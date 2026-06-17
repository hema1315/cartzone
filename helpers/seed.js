const mongoose = require('mongoose');
const { Product } = require('./models/product'); // تأكد من مسار الـ Model بتاعك

// 1. الاتصال بقاعدة البيانات
mongoose.connect('mongodb://localhost:27017/your-db-name', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB for seeding...'))
.catch(err => console.error('Could not connect...', err));

const products = [
    // هنا تحط كل الـ JSON اللي بعتهولك قبل كدا (الـ 10 منتجات أو أكتر)
    {
        "name": "iPhone 15 Pro",
        "description": "Apple's latest flagship smartphone.",
        "price": 999,
        "countInStock": 50,
        "brand": "Apple",
        "category": "65f123abc..." // حط هنا الـ ID بتاع الكاتيجوري اللي في الداتا بيز عندك
    },
    // ... باقي المنتجات
];

const seedDB = async () => {
    try {
        // 2. مسح البيانات القديمة (عشان متعملش Duplicate)
        await Product.deleteMany({}); 
        
        
        await Product.insertMany(products);
        
        console.log('Database Seeded Successfully! ✅');
    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
     
        mongoose.connection.close();
    }
};

seedDB();