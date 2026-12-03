import '../config/environment.config.js';
import mongoose from 'mongoose';
import connectToMongoDB from '../config/mongo.config.js';
import User from '../models/user.model.js';
import Category from '../models/category.model.js';
import Material from '../models/material.model.js';
import { generateHash } from '../utils/bcrypt.util.js';

const DEMO_USERS = [
    { nombre: 'Metalúrgica San Martín', email: 'ventas@metalurgicasm.demo' },
    { nombre: 'Reciclados del Sur', email: 'contacto@recicladosdelsur.demo' },
    { nombre: 'Taller Industrial Norte', email: 'compras@tallernorte.demo' },
    { nombre: 'Aberturas Oeste S.R.L.', email: 'lotes@aberturasoeste.demo' }
];

const DEMO_CATEGORIES = [
    { nombre: 'Metales No Ferrosos', descripcion: 'Cobre, bronce, aluminio y plomo de alta pureza', color: '#24A148' },
    { nombre: 'Metales Ferrosos y Aleaciones', descripcion: 'Acero inoxidable, tungsteno, titanio y rezagos industriales', color: '#0EA5E9' },
    { nombre: 'Motores y Transformadores', descripcion: 'Motores eléctricos, bobinados y transformadores en desuso', color: '#F59E0B' },
    { nombre: 'Electrónica y Especiales', descripcion: 'Plaquetas, baterías y metales nobles / catalizadores', color: '#8B5CF6' }
];

const DEMO_MATERIALS = [
    {
        nombre: 'Cobre Brillante de 1ra (Pelado)',
        descripcion: 'Lote de cobre limpio sin esmalte ni soldaduras, proveniente de tendido eléctrico industrial. Listo para retirar o enviar.',
        tipo_operacion: 'venta',
        precio_por_kg: 9200,
        moneda: 'ARS',
        stock_kg: 180,
        estado: 'disponible',
        imagen_url: '/images/Cobre.jpeg',
        categoria: 'Metales No Ferrosos',
        vendedorEmail: 'ventas@metalurgicasm.demo'
    },
    {
        nombre: 'Bronce Industrial y Válvulas',
        descripcion: 'Piezas de bronce macizo, bujes y recortes clasificados de tornería. Excelente rendimiento para fundición.',
        tipo_operacion: 'venta',
        precio_por_kg: 6400,
        moneda: 'ARS',
        stock_kg: 320,
        estado: 'disponible',
        imagen_url: '/images/Bronce.jpeg',
        categoria: 'Metales No Ferrosos',
        vendedorEmail: 'contacto@recicladosdelsur.demo'
    },
    {
        nombre: 'Aluminio Perfil Limpio',
        descripcion: 'Recortes de carpintería de aluminio blanco y natural, sin tornillos ni burletes de hierro.',
        tipo_operacion: 'venta',
        precio_por_kg: 2850,
        moneda: 'ARS',
        stock_kg: 650,
        estado: 'disponible',
        imagen_url: '/images/Aluminio.jpeg',
        categoria: 'Metales No Ferrosos',
        vendedorEmail: 'lotes@aberturasoeste.demo'
    },
    {
        nombre: 'Acero Inoxidable 304 / 316',
        descripcion: 'Chapas, cañerías y recortes de acero inoxidable calidad alimenticia. Se entrega en pallets.',
        tipo_operacion: 'venta',
        precio_por_kg: 1950,
        moneda: 'ARS',
        stock_kg: 900,
        estado: 'disponible',
        imagen_url: '/images/Acero inoxidable.jpeg',
        categoria: 'Metales Ferrosos y Aleaciones',
        vendedorEmail: 'ventas@metalurgicasm.demo'
    },
    {
        nombre: 'Plomo en Lingotes y Caños',
        descripcion: 'Plomo recuperado limpio en lingotes y recortes de cañería sin impurezas.',
        tipo_operacion: 'venta',
        precio_por_kg: 2100,
        moneda: 'ARS',
        stock_kg: 410,
        estado: 'disponible',
        imagen_url: '/images/plomo.jpeg',
        categoria: 'Metales No Ferrosos',
        vendedorEmail: 'contacto@recicladosdelsur.demo'
    },
    {
        nombre: 'Motores Eléctricos Trifásicos',
        descripcion: 'Lote de motores industriales y compresores en desuso con bobinado de cobre intacto.',
        tipo_operacion: 'venta',
        precio_por_kg: 1650,
        moneda: 'ARS',
        stock_kg: 540,
        estado: 'disponible',
        imagen_url: '/images/Motores.jpeg',
        categoria: 'Motores y Transformadores',
        vendedorEmail: 'ventas@metalurgicasm.demo'
    },
    {
        nombre: 'Plaquetas y Chatarra Electrónica',
        descripcion: 'Motherboards, placas de servidores y rezagos informáticos clasificados listos para recuperación.',
        tipo_operacion: 'venta',
        precio_por_kg: 3900,
        moneda: 'ARS',
        stock_kg: 210,
        estado: 'disponible',
        imagen_url: '/images/chatarra electronica.jpeg',
        categoria: 'Electrónica y Especiales',
        vendedorEmail: 'contacto@recicladosdelsur.demo'
    },
    {
        nombre: 'Titanio Industrial Grado 2/5',
        descripcion: 'Planchas, ánodos y recortes de titanio certificados para industria química.',
        tipo_operacion: 'venta',
        precio_por_kg: 14800,
        moneda: 'ARS',
        stock_kg: 65,
        estado: 'disponible',
        imagen_url: '/images/Titanio.jpeg',
        categoria: 'Metales Ferrosos y Aleaciones',
        vendedorEmail: 'lotes@aberturasoeste.demo'
    },
    {
        nombre: 'Insertos de Tungsteno / Widia',
        descripcion: 'Buscamos comprar insertos, fresas y mechas de carburo de tungsteno usados en cualquier cantidad.',
        tipo_operacion: 'compra',
        precio_por_kg: 24500,
        moneda: 'ARS',
        stock_kg: 120,
        estado: 'disponible',
        imagen_url: '/images/Widias.jpeg',
        categoria: 'Metales Ferrosos y Aleaciones',
        vendedorEmail: 'compras@tallernorte.demo'
    },
    {
        nombre: 'Baterías Automotrices en Desuso',
        descripcion: 'Compramos lotes de baterías de auto, camión y autoelevadores por peso en depósito.',
        tipo_operacion: 'compra',
        precio_por_kg: 980,
        moneda: 'ARS',
        stock_kg: 1500,
        estado: 'disponible',
        imagen_url: '/images/Baterias.jpeg',
        categoria: 'Electrónica y Especiales',
        vendedorEmail: 'compras@tallernorte.demo'
    }
];

async function runSeed() {
    await connectToMongoDB();

    const passwordHash = await generateHash('DemoMetales2026!');
    const usersByEmail = {};

    for (const demo of DEMO_USERS) {
        let user = await User.findOne({ email: demo.email });
        if (!user) {
            user = await User.create({
                nombre: demo.nombre,
                email: demo.email,
                password: passwordHash,
                email_verificado: true,
                activo: true
            });
        }
        usersByEmail[demo.email] = user;
    }

    const defaultOwner = usersByEmail['ventas@metalurgicasm.demo'];
    const categoriesByName = {};

    for (const catData of DEMO_CATEGORIES) {
        let cat = await Category.findOne({ nombre: catData.nombre });
        if (!cat) {
            cat = await Category.create({
                ...catData,
                fk_id_usuario: defaultOwner._id
            });
        }
        categoriesByName[catData.nombre] = cat;
    }

    let createdCount = 0;
    for (const mat of DEMO_MATERIALS) {
        const owner = usersByEmail[mat.vendedorEmail] || defaultOwner;
        const category = categoriesByName[mat.categoria] || null;
        const exists = await Material.findOne({
            nombre: mat.nombre,
            fk_id_usuario: owner._id
        });
        if (!exists) {
            await Material.create({
                nombre: mat.nombre,
                descripcion: mat.descripcion,
                tipo_operacion: mat.tipo_operacion,
                precio_por_kg: mat.precio_por_kg,
                moneda: mat.moneda,
                stock_kg: mat.stock_kg,
                estado: mat.estado,
                imagen_url: mat.imagen_url,
                fk_id_categoria: category ? category._id : null,
                fk_id_usuario: owner._id
            });
            createdCount += 1;
        }
    }

    console.log(`Seed completado: ${DEMO_USERS.length} usuarios demo, ${DEMO_CATEGORIES.length} categorias, ${createdCount} publicaciones nuevas.`);
    await mongoose.disconnect();
}

runSeed().catch(async (err) => {
    console.error('Error ejecutando seed:', err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
});
