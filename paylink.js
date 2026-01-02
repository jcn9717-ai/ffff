// api/paylink-handler.js
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

    const API_ID = 'APP_ID_1764004501612';
    const SECRET_KEY = '02a622db-e616-3b98-a889-7f57c2bdb2af';
    const AUTH_URL = 'https://restapi.paylink.sa/api/auth';
    const INVOICE_URL = 'https://restapi.paylink.sa/api/addInvoice';

    try {
        // 1. طلب التوكن (Authentication)
        const authResponse = await fetch(AUTH_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                apiId: API_ID,
                secretKey: SECRET_KEY,
                persistToken: false
            })
        });

        const authData = await authResponse.json();
        if (!authData.id_token) throw new Error('فشل الحصول على التوكن');

        // 2. إنشاء الفاتورة (Add Invoice)
        const invoiceResponse = await fetch(INVOICE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authData.id_token}`
            },
            body: JSON.stringify({
                amount: 100,
                clientEmail: "test@example.com",
                clientMobile: "0501234567",
                clientName: "عميل تجريبي",
                callBackUrl: "https://your-github-username.github.io/success", // تأكد من حرف B الكبير
                orderNumber: "Order-" + Date.now(),
                products: [
                    { title: "منتج تجريبي", price: 100, qty: 1 }
                ]
            })
        });

        const invoiceData = await invoiceResponse.json();
        
        // إرجاع رابط الدفع للمتصفح
        res.status(200).json({ url: invoiceData.url });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}