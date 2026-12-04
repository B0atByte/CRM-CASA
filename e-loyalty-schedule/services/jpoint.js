const axios = require('axios');
const { randomInt, createHmac } = require('crypto');

require('dotenv').config()
const fetch = require('node-fetch');

const auth_jpoint = async () => {
  console.log('aaa');
  console.log('JPOINT_NEW_URL ->',process.env.JPOINT_NEW_URL);
  console.log('JPOINT_PARTNER_CODE ->',process.env.JPOINT_PARTNER_CODE);
  console.log('JPOINT_CLIENT_ID ->',process.env.JPOINT_CLIENT_ID);
  console.log('JPOINT_CLIENT_SECRET ->',process.env.JPOINT_CLIENT_SECRET);

  const payload = JSON.stringify({
    partnerCode: process.env.JPOINT_PARTNER_CODE,
    clientId: process.env.JPOINT_CLIENT_ID,
    clientSecret: process.env.JPOINT_CLIENT_SECRET,
  });

  console.log('payload',payload);

  const headers = {
    "Content-Type": "application/json"
  }

  const requestOptions = {
    method: "POST",
    headers: headers,
    body: payload,
    redirect: "follow"
  };

  try {
    const response = await fetch(`${process.env.JPOINT_NEW_URL}/partner/auth`, requestOptions);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}: ${response.statusText}`);
    }
    const result = await response.json();
    console.log(result);
    return result;
  } catch (error) {
    console.error("Error during fetch:", error.message);
    return null;
  }
}

const verify_jpoint = async (access_token, phone_number, identity) => {
  try {
    console.log('verify_jpoint access_token',access_token);
    console.log('verify_jpoint phone_number',phone_number);
    console.log('verify_jpoint identity',identity);

    const headers = {
      "Authorization": `bearer ${access_token}`
    }
  
    const requestOptions = {
      method: "GET",
      headers: headers,
      redirect: "follow"
    };

    const response =  await fetch(`${process.env.JPOINT_NEW_URL}/partner/member/phone-identity?telephone=${phone_number}&identity=${identity}` , requestOptions)
    console.log('===============================================');
    console.log(response);
    console.log('===============================================');
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }
    const result = await response.json();
    console.log('verify_jpoint get',result);

    return result

  } catch (error) {
    console.log(error);
    console.log('verify_jpoint error',error);
    return null
  }
}

const register_jpoint = async (access_token, memberProfile) => {
  try {
    console.log('register_jpoint access_token',access_token);
    console.log('register_jpoint memberProfile',memberProfile);

    const payload = JSON.stringify({
        email : memberProfile.Email, 
        firstName : memberProfile.Firstname,
        lastName : memberProfile.Lastname,
        telephone : memberProfile.MobileNo,
        gender : memberProfile.Gender,
        nationality : 'Thai',
        dateOfBirth : memberProfile.Birthday.substring(0,10),
        identityCardNumber : memberProfile.Idcard, 
        passportNumber: '',
        newsletterConsent: true,
        termsAndConditionsConsent: true
    });
  
    console.log('register_jpoint payload',payload);
  
    const headers = {
      "Content-Type": "application/json",
      "Authorization": `bearer ${access_token}`
    }
  
    const requestOptions = {
      method: "POST",
      headers: headers,
      body: payload,
      redirect: "follow"
    };

    const response = await fetch(`${process.env.JPOINT_URL}/partner/member/register`, requestOptions);
    if (!response.ok) {
      throw new Error(`register_jpoint Response status: ${response.status} message: ${response.statusText}`);
    }
    const result = await response.json();
    console.log('register_jpoint post',result);

    return result
  } catch (error) {
    console.log('register_jpoint error',error);
    return error
  }
}

module.exports = {
  auth_jpoint,
  verify_jpoint,
  register_jpoint
}

// auth_jpoint()