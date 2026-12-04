require('dotenv').config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const createError = require('http-errors');
const nodeVault = require('node-vault');
const { SuccessResponse } = require('./v1/common/response');

async function loadVaultSecrets() {
    if (process.env.ENVIRONMENT !== "localhost" && process.env.ENVIRONMENT !== "production") {
        try {
            const vault = nodeVault({
                endpoint: process.env.VAULT_ADDR,
                token: process.env.VAULT_TOKEN
            });

            try {
                await vault.tokenLookupSelf();
            } catch (tokenError) {
                console.error('Invalid Vault token:', tokenError.message);
                throw new Error('Invalid Vault token');
            }

            const result = await vault.read('e-loyalty/data/e-loyalty-api');
            if (!result || !result.data || !result.data.data) {
                throw new Error('Invalid Vault response format');
            }

            const secrets = result.data.data;
            Object.keys(secrets).forEach((key) => {
                process.env[key] = secrets[key];
            });
            console.log('Successfully loaded secrets from Vault');
        } catch (error) {
            console.error('Error loading secrets from Vault:', error.message);
            if (process.env.ENVIRONMENT !== "localhost") {
                throw error;
            }
        }
    }
}

async function initializeApp() {
    const app = express();
    var corsOptions = {
        origin: process.env.WHITE_LIST || "*"
    };

    app.use(cors(corsOptions));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(bodyParser.json());

    app.get('/health', (req, res) => {
        res.status(200).json({
            status: 'healthy',
            service: 'E-Loyalty API',
            timestamp: new Date().toISOString(),
            uptime: process.uptime()
        });
    });

    // serve uploaded images (card/coupon/banner/blog) so the member app (public casa-api,
    // API_URL_POOL + /<folder>/<file>) can show images uploaded via the backoffice.
    // They are written to the backoffice-api upload dir, so read from there (same machine).
    // NOTE: ./files/receipts is intentionally NOT served (may contain customer PII).
    const path = require('path');
    const boFilesDir = path.join(__dirname, '..', 'e-loyalty-backoffice-api', 'files');
    for (const folder of ['vip', 'images', 'banners', 'blogs']) {
        app.use(`/${folder}`, express.static(path.join(boFilesDir, folder)));
    }
    app.use('/api/v1', require('./v1'));
    app.get("/", (req, res) => {
        return res.send(new SuccessResponse(true, `🥰 Welcome to ${process.env.APP_NAME} 🎉`, null));
    });

    app.use((req, res, next) => {
        next(createError(404));
    });

    app.use((err, req, res, next) => {
        if (err.name === 'JsonWebTokenError') err = createError(401);
        if (err.name === 'TokenExpiredError') err = createError(401);
        if (err.name === 'SequelizeUniqueConstraintError') err = createError(409);
        if (err.name === 'SequelizeForeignKeyConstraintError') err = createError(404, 'reference');
        
        req.error = req.error || err.message;
        if (err.config) {
            req.error = `${req.error} ${err.config.url}`;
            if (err.response && err.config.responseType !== 'stream') {
                req.error = `${req.error} ${JSON.stringify(err.response.data)}`;
            }
        }
        if (!err.status) err = createError(500);

        res.status(err.status).json({
            message: err.message,
        });
    });

    return app;
}

(async () => {
    try {
        await loadVaultSecrets();
        const app = await initializeApp();
        const PORT = process.env.PORT || 4501;
        
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}.`);
        });
    } catch (error) {
        console.error('Failed to start server:', error); 
        process.exit(1);
    }
})();
