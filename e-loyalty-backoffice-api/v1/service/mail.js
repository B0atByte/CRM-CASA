var sendgrid = require('@sendgrid/mail');
var mail = require('./../config/mail');

module.exports.send = ( payload ) => {

    switch ( process.env.MAIL_DRIVER ) {
        case 'sendgrid':
            sendGrid( payload );
            break;
    
        default:
            console.log('Invalid mail driver');
            break;
    }

}

async function sendGrid ( payload ) {

    sendgrid.setApiKey( mail.provider.sendgrid.key );

    // const msg = {
    //     to: 'majoricasoft@gmail.com',
    //     from: 'test@example.com',
    //     subject: 'Sending with SendGrid is Fun',
    //     text: 'and easy to do anywhere, even with Node.js',
    //     html: '<strong>and easy to do anywhere, even with Node.js</strong>',
    // };

    let response = await sendgrid.send( payload );

}

// Example
// var mail = require('./../service/mail');
// mail.send({
//     to: 'majoricasoft@gmail.com',
//     from: 'test@example.com',
//     subject: 'Sending with SendGrid is Fun',
//     text: 'and easy to do anywhere, even with Node.js',
//     html: '<strong>and easy to do anywhere, even with Node.js</strong>',
// });

// res.send('1');