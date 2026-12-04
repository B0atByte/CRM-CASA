require( 'dotenv' ).config();
const { createHmac, randomInt } = require('crypto')
const padZero = (number, length = 2) => number.toString().padStart(length, '0')
const fetch = require('node-fetch');

let counter = randomInt(10000000)

const fetchWithTimeout = (url, options = {}, timeout = 10000) => {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Request timeout")), timeout)
    ),
  ]);
};

const auth_jpoint = async () => {
  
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
    const response = await fetchWithTimeout(`${process.env.JPOINT_URL}/partner/auth`, requestOptions, 5000);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}: ${response.statusText}`);
    }
    const result = await response.json();
    console.log(result);
    return result;
    // return null
  } catch (error) {
    console.error("Error during fetch:", error.message);
    return null;
  }

}


const createRequestNumber = () => {
  const now = new Date()
  const order = counter
  counter = (counter + 1) % 10000000
  const random = randomInt(100)
  return 'CASA' +
    padZero(now.getUTCFullYear() % 100) +
    padZero(now.getUTCMonth() + 1) +
    padZero(now.getUTCDate()) +
    padZero(now.getUTCHours()) +
    padZero(now.getUTCMinutes()) +
    padZero(now.getUTCSeconds()) +
    padZero(order, 7) +
    padZero(random, 2)
}

const check_by_phone_number = async (access_token, phone_number) => {
  try {
    console.log('check_by_phone_number access_token',access_token);
    console.log('check_by_phone_number phone_number',phone_number);

    const headers = {
      "Authorization": `bearer ${access_token}`
    }
  
    const requestOptions = {
      method: "GET",
      headers: headers,
      redirect: "follow"
    };

    const response =  await fetch(`${process.env.JPOINT_URL}/partner/member?identity=${phone_number}` , requestOptions)
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }
    const result = await response.json();
    console.log('check_by_phone_number get',result);

    return result?.data
  } catch (error) {
    console.log('check_by_phone_number error',error);
    return null
  }
}

const check_by_phone_number_and_identity = async (access_token, phone_number, identity) => {
  try {
    console.log('check_by_phone_number_and_identity access_token',access_token);
    console.log('check_by_phone_number_and_identity phone_number',phone_number);
    console.log('check_by_phone_number_and_identity identity',identity);

    const headers = {
      "Authorization": `bearer ${access_token}`
    }
  
    const requestOptions = {
      method: "GET",
      headers: headers,
      redirect: "follow"
    };

    const response =  await fetch(`${process.env.JPOINT_URL}/partner/member/phone-identity?telephone=${phone_number}&identity=${identity}` , requestOptions)

    if (!response.ok) {
      console.log(`Response status: ${response.status}`);
      
      // throw new Error(`Response status: ${response.status}`);
      return {}
    }
    const result = await response.json();
    console.log('check_by_phone_number_and_identity get',result);

    return result?.data
  } catch (error) {
    
    console.log('check_by_phone_number_and_identity error',error);
    return null
  }
}

const register_jpoint = async (access_token, first_name, last_name, gender, birth_date, email, id_type, id_card, passport, phone_number, ref_code) => {
  try {
    console.log('register_jpoint access_token',access_token);
    console.log('register_jpoint first_name',first_name);
    console.log('register_jpoint last_name',last_name);
    console.log('register_jpoint gender',gender);
    console.log('register_jpoint birth_date',birth_date);
    console.log('register_jpoint email',email);
    console.log('register_jpoint id_type',id_type);
    console.log('register_jpoint id_card',id_card);
    console.log('register_jpoint passport',passport);
    console.log('register_jpoint phone_number',phone_number);
    console.log('register_jpoint ref_code',ref_code);

    const payload = JSON.stringify({
        email : email, 
        firstName : first_name,
        lastName : last_name,
        telephone : phone_number,
        gender : gender,
        nationality : id_type === 'idcard' ? 'Thai' : 'Foreigner',
        dateOfBirth : birth_date,
        identityCardNumber : id_card ? id_card : '', 
        passportNumber: passport ? passport : '',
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

    return result?.data
  } catch (error) {
    console.log('register_jpoint error',error);
    return null
  }
}

const burn_point = async (access_token, member_code, usage_point) => {
  try {
    console.log('burn_point');
    const payload = JSON.stringify({
      businessDate: new Date().toISOString().substring(0, 10),
      creditCode: "POINT",
      creditUsageAmount: usage_point,
      memberCode: member_code,
      ref1: "JPOINT",
      brandName: 'CASA LAPIN',
      requestNumber: createRequestNumber(),
      requestType: "Submit"
    });

    console.log('burn_point payload',payload);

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

    const response = await fetch(`${process.env.JPOINT_URL}/partner/credit/usage`, requestOptions);
    if (!response.ok) {
      throw new Error(`burn_point Response status: ${response.status} message: ${response.statusText}`);
    }
    const result = await response.json();
    console.log('burn_point post',result);

    return { status: true, data: result } 
  } catch (error) {
    console.log('burn_point error',error);
    return { status: false, data: null }
  }
}

module.exports = {
  auth_jpoint,
  createRequestNumber,
  check_by_phone_number,
  check_by_phone_number_and_identity,
  register_jpoint,
  burn_point
}