var otp_data_template = {
  EMAIL: "",
  MOBILE_NO: "",
  FIRST_NAME: "",
  LAST_NAME: "",
  ID_CARD: "",
  PASSPORT_NO: "",
  BIRTHDATE: null,
  SOCIAL_ID: "LINE",
  UID: "",
  GENDER: ""
};

// N = ยังไม่ยืนยัน
// Y = ยืนยันแล้ว
// W = Wait
// R = Reject

export const state = () => ({
  phone_number: "",
  id_card: "",
  profile: {},
  profile_jpoint: {},
  point_amount: 0,
  get_creditline_success: false,
  creditLineStatus: {},

  liff_profile: {
    userId: "",
    displayName: "",
    pictureUrl: "",
    statusMessage: "",
  },

  line_token: "", // auth token (Alway change)
  line_user_id: "",

  connectEkyc: false,

  verify_ekyc: false,
  verify_jpoint: false,
  verify_identity: false,
  otp_verify: {
    id_card: "",
    phone_number: "",
    otp_ref: "",
  },
  otp_data: { ...otp_data_template },
  errorMsg:'',
  event: null,
  verify_phone : false,
  connect_jpoint : false,
  result_connect_jpoint : false,
  type: 'comeback',
  landing: false,
  try_connect: false
});

export const mutations = {
  SET_PHONE_NUMBER(state, phone_number) {
    state.phone_number = phone_number
  },
  SET_ID_CARD(state, id_card) {
    state.id_card = id_card
  },
  SET_PROFILE(state, object_profile) {
    state.profile = object_profile
  },
  SET_PROFILE_JPOINT(state, object_profile_jpoint) {
    state.profile_jpoint = object_profile_jpoint
  },
  SET_POINT_AMOUNT(state, point_amount) {
    state.point_amount = point_amount
  },

  SET_LINE_TOKEN(state, line_token) {
    state.line_token = line_token
  },

  SET_CONNECT_JPOINT(state, connect_jpoint) {
    state.connect_jpoint = connect_jpoint
  },
  SET_RESULT_CONNECT_JPOINT(state, result_connect_jpoint) {
    state.result_connect_jpoint = result_connect_jpoint
  },

  SET_LINE_USER_ID(state, line_user_id) {
    console.log('SET_LINE_USER_ID',line_user_id);
    state.line_user_id = line_user_id
  },

  SET_PREPARE_OTP_DATA(state, data) {
    state.otp_verify.id_card = data.id_card;
    state.otp_verify.phone_number = data.phone_number;
    state.otp_verify.otp_ref = data.otp_ref;
  },

  SET_TYPE(state, data) {
    state.type = data
  },

  SET_LANDING(state, data) {
    state.landing = data
  },


  SET_TRY_CONNECT(state, data) {
    state.try_connect = data
  },

  SET_VERIFY_DATA(state, data) {
    state.otp_data = { ...data };
  },

  SET_VERIFY_PHONE(state, status) {
    state.verify_phone = status
  },

  _creditLineStatus(state, obj) {
    state.get_creditline_success = true;
    state.creditLineStatus = { ...obj };
  },

  _setLiffProfile(state, profile) {
    state.liff_profile = { ...profile };
  },

  _setState(state, { key, value }) {
    state[key] = value;
  },

  _setErrorMsg(state,error){
    state.errorMsg = error;
  }
  ,

  _clearOtpUser(state) {
    state.otp_data = { ...otp_data_template };
  },

  _setLineToken(state, token) {
    state.line_token = token;
  },

  _verifyData(state, data) {
    state.otp_data = { ...data };
  },

  _prepareOtpData(state, data) {
    state.otp_verify.idcard = data.idcard;
    state.otp_verify.mobile = data.mobile;
    state.otp_verify.otp_ref = data.otp_ref;
  },


  _event(state, data) {
    state.event = data
  },
};

export const actions = {
  set_phone_number({ commit }, phone_number) {
    commit("SET_PHONE_NUMBER", phone_number);
  },
  set_id_card({ commit }, id_card) {
    commit("SET_ID_CARD", id_card);
  },
  set_profile({ commit }, object_profile) {
    commit("SET_PROFILE", object_profile);
  },
  set_profile_jpoint({ commit }, object_profile_jpoint) {
    commit("SET_PROFILE_JPOINT", object_profile_jpoint);
  },
  set_point_amount({ commit }, point_amount) {
    commit("SET_POINT_AMOUNT", point_amount);
  },
  set_verify_phone({ commit }, status) {
    commit("SET_VERIFY_PHONE", status);
  },
  set_connect_jpoint({ commit }, status) {
    console.log('set_connect_jpoint status', status);
    
    commit("SET_CONNECT_JPOINT", status);
  },
  set_result_connect_jpoint({ commit }, status) {
    commit("SET_RESULT_CONNECT_JPOINT", status);
  },
  set_type({ commit }, data) {
    commit("SET_TYPE", data);
  },
  set_landing({ commit }, data) {
    commit("SET_LANDING", data);
  },
  set_try_connect({ commit }, data) {
    commit("SET_TRY_CONNECT", data);
  },
};
