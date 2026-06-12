const express = require('express');
const nodemailer = require('nodemailer'); 
const crypto = require('crypto'); 

const app = express();
// На хостингах порт выдается автоматически, поэтому используем process.env.PORT
const PORT = process.env.PORT || 3000; 

const SERVER_IP = 'Manuna_play3000.aternos.me';

// ================= НАСТРОЙКИ БЕЗОПАСНОСТИ =================
const ADMIN_PASSWORD = '20132026'; 
const MY_GMAIL = 'manunasserverminecraft@gmail.com'; 
const MY_APP_PASSWORD = 'ullo rmhn ymrg aqqw'; 
// ==========================================================

let currentStatus = 'offline'; 
let emailDatabase = []; 
let pendingVerifications = {}; 

app.use(express.urlencoded({ extended: true }));

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: MY_GMAIL, pass: MY_APP_PASSWORD },
    tls: { rejectUnauthorized: false }
});

function sendEmailsToEveryone() {
    if (emailDatabase.length === 0) return;
    emailDatabase.forEach(userEmail => {
        const mailOptions = {
            from: MY_GMAIL,
            to: userEmail,
            subject: '🟢 Сервер Minecraft ВКЛЮЧЕН!',
            text: `Привет! Админ запустил сервер! Заходи играть.\nIP адрес: ${SERVER_IP}`
        };
        transporter.sendMail(mailOptions);
    });
}

// Главная страница
app.get('/', (req, res) => {
    res.send(`
        <style>
            body { font-family: sans-serif; text-align: center; margin-top: 50px; background: #121212; color: white; }
            .status { font-size: 24px; font-weight: bold; padding: 10px; display: inline-block; border-radius: 5px; margin-bottom: 20px; }
            .online { background: #2e7d32; }
            .offline { background: #c62828; }
            form { background: #1e1e1e; padding: 20px; display: inline-block; border-radius: 8px; border: 1px solid #333; }
            input { padding: 10px; font-size: 16px; border-radius: 4px; border: 1px solid #555; background: #2a2a2a; color: white; width: 250px; }
            button { padding: 10px 20px; font-size: 16px; border-radius: 4px; border: none; background: #1a73e8; color: white; cursor: pointer; font-weight: bold; }
        </style>
        <h1>Мониторинг сервера Minecraft</h1>
        <div class="status ${currentStatus}">${currentStatus === 'online' ? 'ВКЛЮЧЕН 🟢' : 'ВЫКЛЮЧЕН 🔴'}</div>
        <p>IP сервера: <strong>${SERVER_IP}</strong></p>
        <br><br>
        <form action="/subscribe" method="POST">
            <h3>Уведомить о включении сервера</h3>
            <p style="color: #aaa; font-size: 14px;">Введи свой Email. Мы отправим письмо для подтверждения!</p>
            <input type="email" name="email" placeholder="example@gmail.com" required>
            <button type="submit">Подписаться</button>
        </form>
    `);
});

// Запрос на подписку
app.post('/subscribe', (req, res) => {
    const userEmail = req.body.email;
    if (emailDatabase.includes(userEmail)) {
        return res.send('<h1>Эта почта уже подтверждена!</h1><br><a href="/" style="color: white;">Назад</a>');
    }
    const token = crypto.randomBytes(20).toString('hex');
    pendingVerifications[token] = userEmail;
    
    // ИСПРАВЛЕНО: Сайт теперь сам понимает свой адрес в интернете и подставляет его в ссылку!
    const siteUrl = req.protocol + '://' + req.get('host');
    const verificationLink = `${siteUrl}/verify/${token}`;

    const mailOptions = {
        from: MY_GMAIL,
        to: userEmail,
        subject: '🔒 Подтверждение подписки на уведомления Minecraft',
        text: `Привет! Кто-то указал твою почту на сайте.\n\nЕсли это был ты, нажми на ссылку ниже:\n${verificationLink}`
    };

    transporter.sendMail(mailOptions, (error) => {
        if (error) {
            res.send('<h1>Произошла ошибка. Проверь правильность почты.</h1>');
        } else {
            res.send('<h1>На твою почту отправлено письмо с подтверждением!</h1><br><a href="/" style="color: white;">Назад</a>');
        }
    });
});

app.get('/verify/:token', (req, res) => {
    const token = req.params.token;
    const userEmail = pendingVerifications[token];
    if (userEmail) {
        if (!emailDatabase.includes(userEmail)) emailDatabase.push(userEmail);
        delete pendingVerifications[token];
        res.send('<h1>Отлично! Твоя почта подтверждена.</h1><br><a href="/" style="color: white;">На главную</a>');
    } else {
        res.send('<h1>Ошибка! Ссылка недействительна.</h1>');
    }
});

// Админка
app.get('/admin', (req, res) => {
    res.send(`
        <style>
            body { font-family: sans-serif; text-align: center; margin-top: 50px; background: #1a1a1a; color: white; }
            form { background: #222; padding: 30px; display: inline-block; border-radius: 8px; border: 1px solid #333; }
            input { padding: 10px; font-size: 16px; border-radius: 4px; border: 1px solid #555; background: #2a2a2a; color: white; margin-bottom: 20px; width: 250px; }
            select { padding: 10px; font-size: 16px; border-radius: 4px; border: 1px solid #555; background: #2a2a2a; color: white; margin-bottom: 20px; width: 274px; }
            button { padding: 10px 20px; font-size: 16px; border-radius: 4px; border: none; background: #2e7d32; color: white; cursor: pointer; font-weight: bold; width: 100%; }
        </style>
        <h1>Вход в panel управления</h1>
        <form action="/admin/dashboard" method="POST">
            <p>Шаг 1: Введи секретный пароль</p>
            <input type="password" name="password" placeholder="Пароль админа" required>
            <p>Шаг 2: Кто твой любимый кот? 🐱</p>
            <select name="favorite_cat" required>
                <option value="" disabled selected>Выбери котика</option>
                <option value="nafanya">Нафаня</option>
                <option value="manuna">Манюня</option>
                <option value="kokos">Кокос</option>
            </select>
            <br>
            <button type="submit">Войти в админку</button>
        </form>
    `);
});

app.post('/admin/dashboard', (req, res) => {
    const enteredPassword = req.body.password;
    const chosenCat = req.body.favorite_cat;

    if (enteredPassword !== ADMIN_PASSWORD || chosenCat !== 'manuna') {
        return res.send(`
            <style>body { font-family: sans-serif; text-align: center; margin-top: 100px; background: #1a1a1a; color: white; }</style>
            <h1>❌ Ошибка! Пароль неверный или кот выбран неправильно! Access Denied.</h1>
            <br><a href="/admin" style="color: #1a73e8;">Попробовать снова</a>
        `);
    }

    res.send(`
        <style>
            body { font-family: sans-serif; text-align: center; margin-top: 50px; background: #1a1a1a; color: white; }
            .btn { padding: 15px 30px; font-size: 18px; margin: 10px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; color: white; }
            .btn-on { background: #2e7d32; }
            .btn-off { background: #c62828; }
        </style>
        <h1>Панель управления сервером</h1>
        <p>Привет, Админ! Кот Манюня одобряет твой вход. 🐾</p>
        <p>Сейчас статус на сайте: <strong>${currentStatus === 'online' ? 'ВКЛЮЧЕН 🟢' : 'ВЫКЛЮЧЕН 🔴'}</strong></p>
        <form action="/admin/toggle" method="POST" style="background:none; border:none;">
            <input type="hidden" name="password" value="${enteredPassword}">
            <input type="hidden" name="favorite_cat" value="${chosenCat}">
            <button type="submit" name="status" value="online" class="btn btn-on">🔴 Врубить статус и Оповестить всех по почте</button>
            <button type="submit" name="status" value="offline" class="btn btn-off">⚪ Выключить статус на сайте</button>
        </form>
        <br>
        <p>Подписано игроков (подтвержденных): ${emailDatabase.length}</p>
        <a href="/" style="color: #1a73e8;">Перейти на главную</a>
    `);
});

app.post('/admin/toggle', (req, res) => {
    const enteredPassword = req.body.password;
    const chosenCat = req.body.favorite_cat;
    if (enteredPassword !== ADMIN_PASSWORD || chosenCat !== 'manuna') return res.send('<h1>Ошибка безопасности!</h1>');

    const newStatus = req.body.status;
    currentStatus = newStatus;
    
    if (newStatus === 'online') {
        console.log('🟢 Админ активировал статус! Запуск рассылки писем...');
        sendEmailsToEveryone(); 
    }
    
    res.send(`
        <form id="redirectForm" action="/admin/dashboard" method="POST">
            <input type="hidden" name="password" value="${enteredPassword}">
            <input type="hidden" name="favorite_cat" value="${chosenCat}">
        </form>
        <script>document.getElementById('redirectForm').submit();</script>
    `);
});

app.listen(PORT, () => {
    console.log(`🚀 Код подготовлен к запуску в интернете на порту ${PORT}`);
});
