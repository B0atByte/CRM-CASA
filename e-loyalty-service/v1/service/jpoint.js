require( 'dotenv' ).config();
const fetch = require('node-fetch');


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
    const response = await fetch(`${process.env.JPOINT_URL}/partner/auth`, requestOptions);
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
    console.log('===============================================');
    console.log(response);
    console.log('===============================================');
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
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

    return result
  } catch (error) {
    console.log('register_jpoint error',error);
    return null
  }
}

module.exports = {
  auth_jpoint,
  check_by_phone_number,
  check_by_phone_number_and_identity,
  register_jpoint
}