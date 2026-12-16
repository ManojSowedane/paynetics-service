import issuingService from "../../paynetics/issuing/service.js";
import AppError from "../../shared/errors/app.error.js";
import Account from "../../database/models/account.model.js";
import Customer from "../../database/models/customer.model.js";
import Business from "../../database/models/business.model.js";
import config from "../../config/config.js";

const PROGRAM_BY_CURRENCY = {
  EUR: "account_eur",
  // Add other currencies after confirming Paynetics program IDs.
};

export const syncAccountFromPaynetics = async (accountToken, requestId) => {
  let providerAccount;

  // Step 1: Fetch account details from Paynetics
  try {
    const response = await issuingService.getAccount(accountToken, requestId);
    const providerResponse = response?.data;

    if (providerResponse?.code !== 0 || !providerResponse?.data?.token) {
      throw new AppError(
        "Unable to synchronize account from Paynetics",
        502,
        "PAYNETICS_ACCOUNT_SYNC_FAILED",
        providerResponse,
      );
    }

    providerAccount = providerResponse.data;
  } catch (error) {
    await Account.updateOne(
      { provider: "PAYNETICS", providerAccountId: accountToken },
      {
        $set: {
          syncStatus: "FAILED",
          lastSyncError: error.message,
          lastRequestId: requestId ?? null,
        },
      },
    );

    throw error;
  }

  // Step 2: Update local account record
  const account = await Account.findOneAndUpdate(
    { provider: "PAYNETICS", providerAccountId: accountToken },
    {
      $set: {
        program: providerAccount.program,
        providerMerchantId: providerAccount.merchant,
        providerUserId: providerAccount.user,
        accountType: providerAccount.type,
        accountNumber: providerAccount.number,
        linkKey: providerAccount.link_key,
        isMain: providerAccount.is_main,
        multicurrency: providerAccount.multicurrency,
        providerStatus: providerAccount.status,
        balances: (providerAccount.balances ?? []).map((balance) => ({
          available: balance.available,
          blocked: balance.blocked,
          currency: balance.currency.toUpperCase(),
          token: balance.token,
          iban: balance.iban,
          sortCode: balance.sort_code,
          accountNumber: balance.account_number,
          number: balance.number,
          isMain: balance.is_main,
        })),
        syncStatus: "SYNCED",
        lastSyncedAt: new Date(),
        lastSyncError: null,
        lastRequestId: requestId ?? null,
      },
    },
    { new: true, runValidators: true },
  );

  if (!account) {
    throw new AppError("Local account mapping not found", 404);
  }

  return account;
};

export const createAccount = async (
  {
    ownerType,
    internalUserId,
    internalBusinessId,
    currency,
    accountType = "STANDARD",
    main,
    skipIbanGeneration = false,
    alias,
  },
  requestId,
) => {
  // 1. Validate ownership
  if (ownerType === "INDIVIDUAL" && (!internalUserId || internalBusinessId)) {
    throw new AppError("Invalid individual account ownership", 400);
  }

  if (ownerType === "BUSINESS" && (!internalBusinessId || internalUserId)) {
    throw new AppError("Invalid business account ownership", 400);
  }

  if (!["INDIVIDUAL", "BUSINESS"].includes(ownerType)) {
    throw new AppError("Invalid account owner type", 400);
  }

  //get providerUserId from customer collecction
  let providerUserId;

  if (ownerType === "INDIVIDUAL") {
    const customer = await Customer.findOne({
      provider: "PAYNETICS",
      internalUserId,
    });

    if (!customer?.providerCustomerId) {
      throw new AppError("Paynetics customer mapping not found", 404);
    }

    providerUserId = customer.providerCustomerId;
  } else {
    const business = await Business.findOne({
      provider: "PAYNETICS",
      internalBusinessId,
    });

    if (!business?.providerUserId) {
      throw new AppError("Paynetics business mapping not found", 404);
    }

    providerUserId = business.providerUserId;
  }

  // 2. Create account with Paynetics
  const response = await issuingService.createAccount(
    buildAccountPayload({
      currency,
      accountType,
      merchantId: config.PAYNETICS_MERCHANT_ID,
      userToken: providerUserId,
      main,
      skipIbanGeneration,
      alias,
    }),
    requestId,
  );

  // 3. Validate provider response
  const providerResponse = response?.data;

  if (providerResponse?.code !== 0 || !providerResponse?.data?.token) {
    throw new AppError(
      "Paynetics account creation failed",
      502,
      "PAYNETICS_ACCOUNT_CREATION_FAILED",
      providerResponse,
    );
  }

  const providerAccount = providerResponse.data;

  // 4. Map provider response to our schema
  const accountData = {
    provider: "PAYNETICS",
    ownerType,
    internalUserId: ownerType === "INDIVIDUAL" ? internalUserId : null,
    internalBusinessId: ownerType === "BUSINESS" ? internalBusinessId : null,
    status: "ACTIVE",
    currency: currency.toUpperCase(),

    providerAccountId: providerAccount.token,
    program: providerAccount.program,
    providerMerchantId: providerAccount.merchant,
    providerUserId: providerAccount.user,
    accountType: providerAccount.type,
    accountNumber: providerAccount.number,
    linkKey: providerAccount.link_key,
    isMain: providerAccount.is_main,
    multicurrency: providerAccount.multicurrency,
    providerStatus: providerAccount.status,

    balances: (providerAccount.balances ?? []).map((balance) => ({
      available: balance.available,
      blocked: balance.blocked,
      currency: balance.currency.toUpperCase(),
      token: balance.token,
      iban: balance.iban,
      sortCode: balance.sort_code,
      accountNumber: balance.account_number,
      number: balance.number,
      isMain: balance.is_main,
    })),

    lastRequestId: requestId ?? null,
    syncStatus: "PENDING",
    lastSyncedAt: null,
    lastSyncError: null,
  };

  // 5. Persist account
  await Account.create(accountData);
  const syncedAccount = await syncAccountFromPaynetics(
    providerAccount.token,
    requestId,
  );

  // 6. Return saved account
  return syncedAccount;
};

export const getAccount = async (accountToken) => {
  const account = await Account.findOne({
    provider: "PAYNETICS",
    providerAccountId: accountToken,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  return account;
};

export const listAccounts = async (pagination, requestId) => {
  return issuingService.listAccounts(pagination, requestId);
};

export const updateAccountStatus = async (accountToken, payload, requestId) => {
  const { status } = payload;

  // Validate requested status
  const allowedStatuses = ["active", "blocked"];

  if (!allowedStatuses.includes(status)) {
    throw new AppError("Invalid account status", 400, "INVALID_ACCOUNT_STATUS");
  }

  // Verify local account exists
  const account = await Account.findOne({
    provider: "PAYNETICS",
    providerAccountId: accountToken,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  // Update status at Paynetics
  const response = await issuingService.updateAccountStatus(
    accountToken,
    { status },
    requestId,
  );

  const providerResponse = response?.data;

  if (providerResponse?.code !== 0) {
    throw new AppError(
      "Paynetics account status update failed",
      502,
      "PAYNETICS_ACCOUNT_STATUS_UPDATE_FAILED",
      providerResponse,
    );
  }

  //  synchronize MongoDB
  const syncedAccount = await syncAccountFromPaynetics(accountToken, requestId);
  return {
    success: true,
    message: "Account status updated successfully",
    data: syncedAccount,
  };
};

export const terminateAccount = async (accountToken, requestId) => {
  // Verify local account exists
  const account = await Account.findOne({
    provider: "PAYNETICS",
    providerAccountId: accountToken,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  if (account.status === "TERMINATED") {
    throw new AppError(
      "Account is already terminated",
      400,
      "ACCOUNT_ALREADY_TERMINATED",
    );
  }

  // Terminate account at Paynetics
  const response = await issuingService.terminateAccount(
    accountToken,
    requestId,
  );

  const providerResponse = response?.data;

  if (providerResponse?.code !== 0) {
    throw new AppError(
      "Paynetics account termination failed",
      502,
      "PAYNETICS_ACCOUNT_TERMINATION_FAILED",
      providerResponse,
    );
  }

  // Update local account after provider confirms termination
  const terminatedAccount = await Account.findOneAndUpdate(
    {
      provider: "PAYNETICS",
      providerAccountId: accountToken,
    },
    {
      $set: {
        status: "TERMINATED",
        syncStatus: "SYNCED",
        lastSyncError: null,
        lastSyncedAt: new Date(),
        lastRequestId: requestId ?? null,
      },
    },
    { new: true, runValidators: true },
  );

  return {
    success: true,
    message: "Account terminated successfully",
    data: terminatedAccount,
  };
};

const buildAccountPayload = ({
  currency,
  accountType = "STANDARD",
  merchantId,
  userToken,
  main,
  skipIbanGeneration = false,
  alias,
}) => {
  const program = PROGRAM_BY_CURRENCY[currency?.toUpperCase()];

  if (!program) {
    throw new AppError("Unsupported account currency", 400);
  }

  if (!merchantId || !userToken) {
    throw new AppError("Paynetics merchant or user mapping is missing", 400);
  }

  const payload = {
    program,
    merchant: merchantId,
    user: userToken,
  };

  if (main) payload.main = main;

  payload.skip_iban_generation = skipIbanGeneration;

  if (alias) payload.alias = alias;

  if (accountType === "RESERVED") {
    payload.type = "reserved";
  } else if (accountType !== "STANDARD") {
    throw new AppError("Invalid account type", 400);
  }

  return payload;
};
