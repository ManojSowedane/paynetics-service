import {
  createAccount,
  getAccount,
  listAccounts,
  updateAccountStatus,
  terminateAccount,
} from "../../services/accounts/account.service.js";

export const createAccountController = async (req, res, next) => {
  try {
    const {
      ownerType,
      internalUserId,
      internalBusinessId,
      currency,
      accountType,
      skipIbanGeneration,
      alias,
    } = req.body;

    const account = await createAccount(
      {
        ownerType,
        internalUserId,
        internalBusinessId,
        currency,
        accountType,
        skipIbanGeneration,
        alias,
      },
      req.requestId,
    );

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: account,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
};

export const getAccountController = async (req, res, next) => {
  try {
    const { accountToken } = req.params;

    const account = await getAccount(accountToken);

    return res.status(200).json({
      success: true,
      message: "Account retrieved successfully",
      data: account,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
};

export const listAccountsController = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    const result = await listAccounts(
      {
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 10,
      },
      req.requestId,
    );

    return res.status(200).json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAccountStatusController = async (req, res, next) => {
  try {
    const { status } = req.body;
    const result = await updateAccountStatus(
      req.params.accountToken,
      { status },
      req.requestId,
    );

    return res.status(200).json({
      success: true,
      message: "Account status updated successfully",
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

export const terminateAccountController = async (req, res, next) => {
  try {
    const result = await terminateAccount(
      req.params.accountToken,
      req.requestId,
    );

    return res.status(200).json({
      success: true,
      message: "Account termination request submitted",
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};
