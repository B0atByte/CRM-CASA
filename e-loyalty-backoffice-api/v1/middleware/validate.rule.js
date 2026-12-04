

const { Joi } = require('express-validation')

const validateEmail = Joi.string()
    .regex(/^[a-zA-Z0-9._!#$@]{5,70}$/)
    .required()
    .min(5)
    .max(70)
    .label("Email address");

const validatePassword = Joi.string().regex(/^[a-zA-Z0-9._!#$@]{5,50}$/).required().min(5).max(50);
const confirmPassword = Joi.any().valid(Joi.ref('password')).required().label("Confirm password").options({
});

let validate = { 
	downloadfile: {
		body: {
			filename: Joi.string().required()
		}
	},
	searchFile: {
		body: {
			year: Joi.string().required(),
			month: Joi.string().required()
		}
	},
	login: {
		body: {
			email: Joi.string().email().required(),
			password: Joi.string().required()
		}
	},

	createUser: {
		body: {
			user: {
				email: validateEmail,
				password: validatePassword,
				name: Joi.string().required()
			}
		}
	},
	register: {
		body: {
			email: validateEmail,
			password: validatePassword,
			confirm_password: confirmPassword,
			name: Joi.string().required(),
			last_name: Joi.string().required()
		}
	},
	access_token: {
		body: {
			refresh_token: Joi.string().required().max(256),
		}
	},

	merchant_create: {
		body: {
			bank: Joi.string().required(),
			bank_key: Joi.string().required(),
			bank_secret: Joi.string().required()
		}
	}

}




module.exports = validate;