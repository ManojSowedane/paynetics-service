const pathParam = (value, name) => {
  if (value === undefined || value === null || value === "") {
    throw new Error(`${name} is required`);
  }

  return encodeURIComponent(String(value));
};

const ISSUING_ENDPOINTS = {
  users: {
    create: {
      method: "POST",
      path: "/v2/users",
      operation: "user_create",
    },

    details: (user) => ({
      method: "GET",
      path: `/v2/users/${pathParam(user, "user")}`,
      operation: "user_details",
    }),

    update: (user) => ({
      method: "PUT",
      path: `/v2/users/${pathParam(user, "user")}`,
      operation: "user_update",
    }),

    remove: (user) => ({
      method: "DELETE",
      path: `/v2/users/${pathParam(user, "user")}`,
      operation: "user_remove",
    }),
  },

  accounts: {
    create: {
      method: "POST",
      path: "/v2/accounts",
      operation: "account_create",
    },

    list: ({ page = 1, limit = 10 } = {}) => ({
      method: "GET",
      path: `/v2/accounts/${page}/${limit}`,
      operation: "accounts_list",
    }),

    details: (account) => ({
      method: "GET",
      path: `/v2/accounts/${pathParam(account, "account")}`,
      operation: "account_details",
    }),

    updateStatus: (account) => ({
      method: "PUT",
      path: `/v2/accounts/${pathParam(account, "account")}/status`,
      operation: "account_status",
    }),

    terminate: (account) => ({
      method: "DELETE",
      path: `/v2/accounts/${pathParam(account, "account")}`,
      operation: "account_terminate",
    }),
  },

  cards: {
    create: {
      method: "POST",
      path: "/v2/cards",
      operation: "card_create",
    },

    list: ({ page = 1, limit = 10 } = {}) => ({
      method: "GET",
      path: `/v2/cards/${page}/${limit}`,
      operation: "cards_list",
    }),

    details: (card) => ({
      method: "GET",
      path: `/v2/cards/${pathParam(card, "card")}`,
      operation: "card_details",
    }),

    convert: (card) => ({
      method: "PUT",
      path: `/v2/cards/${pathParam(card, "card")}/convert`,
      operation: "card_convert",
    }),

    activate: (card) => ({
      method: "PUT",
      path: `/v2/cards/${pathParam(card, "card")}/activate`,
      operation: "card_activate",
    }),

    renew: (card) => ({
      method: "PUT",
      path: `/v2/cards/${pathParam(card, "card")}/renew`,
      operation: "card_renew",
    }),

    updateStatus: (card) => ({
      method: "PUT",
      path: `/v2/cards/${pathParam(card, "card")}/status`,
      operation: "card_status",
    }),

    terminate: (card) => ({
      method: "DELETE",
      path: `/v2/cards/${pathParam(card, "card")}`,
      operation: "card_terminate",
    }),

    updateGroups: (card) => ({
      method: "PUT",
      path: `/v2/cards/${pathParam(card, "card")}/groups`,
      operation: "card_groups",
    }),

    pin: {
      retrieve: (card) => ({
        method: "GET",
        path: `/v2/cards/${pathParam(card, "card")}/pin`,
        operation: "card_retrieve_pin",
      }),

      send: (card) => ({
        method: "POST",
        path: `/v2/cards/${pathParam(card, "card")}/pin/send`,
        operation: "card_send_pin",
      }),

      reset: (card) => ({
        method: "DELETE",
        path: `/v2/cards/${pathParam(card, "card")}/pin/reset`,
        operation: "card_reset_pin",
      }),
    },

    threeDS: {
      enroll: (card) => ({
        method: "POST",
        path: `/v2/cards/${pathParam(card, "card")}/3ds`,
        operation: "card_3ds_enrol",
      }),

      update: (card) => ({
        method: "PUT",
        path: `/v2/cards/${pathParam(card, "card")}/3ds`,
        operation: "card_3ds_update",
      }),

      remove: (card) => ({
        method: "DELETE",
        path: `/v2/cards/${pathParam(card, "card")}/3ds`,
        operation: "card_3ds_remove",
      }),
    },

    provisioning: {
      apple: (card) => ({
        method: "POST",
        path: `/v2/cards/${pathParam(card, "card")}/push-provisioning/apple`,
        operation: "push_provisioning_apple_card",
      }),

      google: (card) => ({
        method: "POST",
        path: `/v2/cards/${pathParam(card, "card")}/push-provisioning/google`,
        operation: "push_provisioning_google_card",
      }),
    },
  },

  transactions: {
    list: ({ page = 1, limit = 20 } = {}) => ({
      method: "GET",
      path: `/v2/transactions/${page}/${limit}`,
      operation: "transactions_list",
    }),
  },
};

export default ISSUING_ENDPOINTS;
