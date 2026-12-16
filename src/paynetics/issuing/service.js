import issuingClient from "./payneticsClient.js";
import ISSUING_ENDPOINTS from "./endpoints.js";

class IssuingService {
  async execute(endpoint, { body, params, requestId } = {}) {
    if (!endpoint?.method || !endpoint?.path || !endpoint?.operation) {
      throw new Error("Invalid Paynetics Issuing endpoint definition");
    }

    const method = endpoint.method.toLowerCase();

    if (typeof issuingClient[method] !== "function") {
      throw new Error(`Unsupported HTTP method: ${endpoint.method}`);
    }

    return issuingClient[method]({
      path: endpoint.path,
      operation: endpoint.operation,
      body,
      params,
      requestId,
    });
  }

  // -------------------users-------------------

  async createUser(payload, requestId) {
    return this.execute(ISSUING_ENDPOINTS.users.create, {
      body: payload,
      requestId,
    });
  }

  async getUser(userToken, requestId) {
    const endpoint = ISSUING_ENDPOINTS.users.details(userToken);

    return this.execute(endpoint, { requestId });
  }

  async updateUser(userToken, payload, requestId) {
    const endpoint = ISSUING_ENDPOINTS.users.update(userToken);

    return this.execute(endpoint, {
      body: payload,
      requestId,
    });
  }

  async removeUser(userToken, requestId) {
    const endpoint = ISSUING_ENDPOINTS.users.remove(userToken);

    return this.execute(endpoint, { requestId });
  }

  // ---------------- ACCOUNTS ----------------

  async createAccount(payload, requestId) {
    return this.execute(ISSUING_ENDPOINTS.accounts.create, {
      body: payload,
      requestId,
    });
  }

  async getAccount(accountToken, requestId) {
    const endpoint = ISSUING_ENDPOINTS.accounts.details(accountToken);

    return this.execute(endpoint, { requestId });
  }

  async listAccounts(pagination = {}, requestId) {
    const endpoint = ISSUING_ENDPOINTS.accounts.list(pagination);

    return this.execute(endpoint, { requestId });
  }

  async updateAccountStatus(accountToken, payload, requestId) {
    const endpoint = ISSUING_ENDPOINTS.accounts.updateStatus(accountToken);

    return this.execute(endpoint, {
      body: payload,
      requestId,
    });
  }

  async terminateAccount(accountToken, requestId) {
    const endpoint = ISSUING_ENDPOINTS.accounts.terminate(accountToken);

    return this.execute(endpoint, { requestId });
  }

  // ---------------- CARDS ----------------

  async createCard(payload, requestId) {
    return this.execute(ISSUING_ENDPOINTS.cards.create, {
      body: payload,
      requestId,
    });
  }

  async getCard(cardToken, requestId) {
    const endpoint = ISSUING_ENDPOINTS.cards.details(cardToken);

    return this.execute(endpoint, { requestId });
  }

  async listCards(pagination = {}, requestId) {
    const endpoint = ISSUING_ENDPOINTS.cards.list(pagination);

    return this.execute(endpoint, { requestId });
  }

  async activateCard(cardToken, payload = {}, requestId) {
    const endpoint = ISSUING_ENDPOINTS.cards.activate(cardToken);

    return this.execute(endpoint, {
      body: payload,
      requestId,
    });
  }

  async updateCardStatus(cardToken, payload, requestId) {
    const endpoint = ISSUING_ENDPOINTS.cards.updateStatus(cardToken);

    return this.execute(endpoint, {
      body: payload,
      requestId,
    });
  }

  async terminateCard(cardToken, requestId) {
    const endpoint = ISSUING_ENDPOINTS.cards.terminate(cardToken);

    return this.execute(endpoint, { requestId });
  }

  // ---------------- TRANSACTIONS ----------------

  async listTransactions(pagination = {}, requestId) {
    const endpoint = ISSUING_ENDPOINTS.transactions.list(pagination);

    return this.execute(endpoint, { requestId });
  }

  // -------------------AML-------------------

  async checkNaturalPersonAml(payload, requestId) {
    return this.execute(
      {
        method: "POST",
        path: "/v1/aml",
        operation: "aml_check",
      },
      {
        body: payload,
        requestId,
      },
    );
  }
}

export default new IssuingService();
