import {
  performIndividualAmlCheck,
  createIndividualCustomer,
} from "../../services/customers/customer.service.js";

export const performIndividualAmlCheckController = async (req, res, next) => {
  try {
    const { internalUserId, firstName, lastName, nationality, birthday } =
      req.body;

    const result = await performIndividualAmlCheck({
      internalUserId,
      firstName,
      lastName,
      nationality,
      birthday,
      requestId: req.requestId,
    });

    return res.status(200).json({
      success: true,
      message: "Individual AML check completed successfully",
      data: result,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
};

export const createIndividualCustomerController = async (req, res, next) => {
  try {
    const {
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
    } = req.body;

    const result = await createIndividualCustomer({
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
      requestId: req.requestId,
    });

    return res.status(201).json({
      success: true,
      message: "Individual customer created successfully",
      data: result,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
};
