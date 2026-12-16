import Customer from "../../database/models/customer.model.js";
import issuingService from "../../paynetics/issuing/service.js";
import config from "../../config/config.js";

export const performIndividualAmlCheck = async ({
  internalUserId,
  firstName,
  lastName,
  nationality,
  birthday,
  requestId,
}) => {
  // 1. Validate required information.
  if (!internalUserId || !firstName || !lastName || !birthday) {
    throw new Error("Missing required customer information");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
    throw new Error("Birthday must use YYYY-MM-DD format");
  }

  // 2. Check whether customer mapping already exists.
  const existingCustomer = await Customer.findOne({
    provider: "PAYNETICS",
    internalUserId,
  });

  if (existingCustomer?.providerCustomerId) {
    throw new Error("Customer is already registered with Paynetics");
  }

  // 3. Avoid repeating AML if it was already completed.
  if (existingCustomer?.amlCheckToken) {
    return {
      internalUserId,
      onboardingStatus: existingCustomer.onboardingStatus,
      amlCheckCompleted: true,
    };
  }

  // 4. Prepare Paynetics AML payload.
  const amlPayload = {
    first_name: firstName,
    last_name: lastName,
    birthday,
  };

  if (nationality) {
    amlPayload.nationality = nationality;
  }

  // 5. Call Paynetics AML API.
  const response = await issuingService.checkNaturalPersonAml(
    amlPayload,
    requestId,
  );

  // 6. Check Paynetics business-level response.
  if (response.data?.code !== 0 || !response.data?.data?.token) {
    const error = new Error("Paynetics AML check was unsuccessful");
    error.providerCode = response.data?.code;
    throw error;
  }

  const amlCheckToken = response.data.data.token;

  // 7. Save the AML token and onboarding status.
  const customer = await Customer.findOneAndUpdate(
    {
      provider: "PAYNETICS",
      internalUserId,
    },
    {
      $set: {
        amlCheckToken,
        onboardingStatus: "AML_CHECKED",
        lastRequestId: requestId ?? null,
        lastError: {
          code: null,
          message: null,
        },
      },
      $setOnInsert: {
        provider: "PAYNETICS",
        customerType: "INDIVIDUAL",
        internalUserId,
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );

  return {
    internalUserId: customer.internalUserId,
    onboardingStatus: customer.onboardingStatus,
    amlCheckCompleted: true,
  };
};

export const createIndividualCustomer = async ({
  internalUserId,
  email,
  firstName,
  lastName,
  birthday,
  nationality,
  address1,
  address2,
  country,
  city,
  zip,
  phone,
  mobilePhone,
  requestId,
}) => {
  // 1. Validate required fields.
  if (!internalUserId || !email) {
    throw new Error("Internal user ID and email are required");
  }

  // 2. Find the existing customer mapping.
  const customer = await Customer.findOne({
    provider: "PAYNETICS",
    internalUserId,
  });

  if (!customer) {
    throw new Error("Customer AML verification must be completed first");
  }

  // 3. Prevent duplicate customer creation.
  if (customer.providerCustomerId) {
    return {
      internalUserId,
      providerCustomerId: customer.providerCustomerId,
      onboardingStatus: customer.onboardingStatus,
      alreadyCreated: true,
    };
  }

  // 4. Verify AML token.
  if (!customer.amlCheckToken) {
    throw new Error("AML token is missing for this customer");
  }

  // 5. Get merchant token from configuration.
  const merchantToken = config.MERCHANT_TOKEN;

  if (!merchantToken) {
    throw new Error("Paynetics merchant token is not configured");
  }

  // 6. Prepare Paynetics user creation payload.
  const payload = {
    email,
    aml: customer.amlCheckToken,
    merchant: merchantToken,
  };

  // Add optional fields only when provided.
  const optionalFields = {
    first_name: firstName,
    last_name: lastName,
    birthday,
    nationality,
    address1,
    address2,
    country,
    city,
    zip,
    phone,
    mobile_phone: mobilePhone,
  };

  for (const [key, value] of Object.entries(optionalFields)) {
    if (value !== undefined && value !== null && value !== "") {
      payload[key] = value;
    }
  }

  // 7. Call Paynetics user_create operation.
  const providerResponse = await createUser(payload, requestId);

  // 8. Validate provider-level response.
  if (
    providerResponse.data?.code !== 0 ||
    !providerResponse.data?.data?.token
  ) {
    const error = new Error("Paynetics customer creation failed");
    error.statusCode = 502;
    error.errorCode = "PAYNETICS_CUSTOMER_CREATION_FAILED";
    throw error;
  }

  const providerCustomerId = providerResponse.data.data.token;

  // 9. Save Paynetics customer mapping.
  customer.providerCustomerId = providerCustomerId;
  customer.onboardingStatus = "SUBMITTED";
  customer.lastRequestId = requestId ?? null;
  customer.lastError = {
    code: null,
    message: null,
  };

  await customer.save();

  // 10. Return safe response.
  return {
    internalUserId,
    providerCustomerId,
    onboardingStatus: customer.onboardingStatus,
    alreadyCreated: false,
  };
};

export const createUser = async (payload, requestId) => {
  try {
    const response = await issuingService.createUser(payload, requestId);
  } catch (error) {
    const err = new Error("Paynetics user creation failed");
    err.statusCode = 502;
    err.errorCode = "PAYNETICS_USER_CREATION_FAILED";
    throw err;
  }
};
