import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import dotenv from "dotenv";
dotenv.config();
import axios from "axios";
import session from "client-sessions";
import {v2 as cloudinary} from "cloudinary"; 
import ExcelJS from "exceljs";
import streamifier from "streamifier";
import multer from "multer";
import bcrypt from 'bcrypt';
const upload = multer({
  storage: multer.memoryStorage()
});
import { Resend } from 'resend';

import compression from 'compression';



const resend = new Resend(process.env.RESEND_API);
//re_LUKPihgY_3AG5vRVrG13k973TiS89Bvqb api key for BS-shoes












import {showOrders, resetDB, createTables, createIndexes, getTableData, updateDateFunction, seedCategories, seedColors, seedGender, seedMaterials, seedSizes, populateProducts, populateInventory, populateStocks} from './database.js';
import { getCategories, getColors, getGenders, getMaterials, getSizes, getProducts, getInventory, getStocks, getValue, getOrderValues, addProduct } from './db-functions.js'


//BS shoes credentials
// Cloud Name: diydywafo
// API Key: 589297826928119
// API Secret: fc7bM8GCOxfpPiL1H6Z0OHK22Fo

// cloudinary.config({
//   cloud_name: 'dumi4glsw',
//   api_key: '165756183645637',
//   api_secret: 'vq0uYQCb_0KFmDd3w4t6sUkBFVs'
// })
//some text
cloudinary.config({
  cloud_name: process.env.CLOUDNAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET
})

// cloudinary.api.ping()
//   .then(res => console.log('Connected ✅', res))
//   .catch(err => console.error('Error ❌', err));
// test cloudinary if it has connected
// for checkingthe rate_limit_allowed and when does it reset ==================================================================

const {Pool} = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(session({
  cookieName: "session", //name of the cookie
  secret: process.env.COOKIE_SECRET,
  duration: 60 * 60 * 1000 * 24, //24 hours
  cookie: {
    httpOnly: true, // when true, cookie is not accessible from javascript
  }
}))

app.use(compression({
  level: 6, // compression strength (1-9)
  threshold: 1024 // only compress if response > 1KB
}));

// req.session.user = { id: 1 };
//set the cookie

// if (!req.session.user) {
//   return res.status(401).send('Unauthorized');
//check if the cookie is sent

app.use(express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.use(cors());

app.set('trust proxy', true);

let User = process.env.USER;
let host = process.env.HOST;
let database = process.env.DATABASE;
let dbPort = process.env.DBPORT;
let pass = process.env.PASS;

const pool = new Pool({
  user:User,
  host:host,
  database:database,
  password:pass,
  port:dbPort
})

// pool.on("connect",()=>{
//   console.log("connected with DB!!!");
// });

// resetDB(pool);
// createTables(pool);

// createIndexes(pool);

// seedCategories(pool);

// seedColors(pool);

// seedGender(pool);

// seedMaterials(pool);

// seedSizes(pool);

// updateDateFunction(pool);

// getTableData(pool);

export async function initDB(pool) {
  try {
    // await resetDB(pool);

    // await createTables(pool);

    // await createIndexes(pool);

    // await seedCategories(pool);
    // await seedColors(pool);
    // await seedGender(pool);
    // await seedMaterials(pool);
    // await seedSizes(pool);

    // await updateDateFunction(pool);

    // await getTableData(pool);

    console.log("DB fully initialized 🚀");

  } catch (err) {
    console.error("DB init failed:", err);
  }
}

// initDB(pool);
// showOrders(pool);

async function addMissingColors(pool) {
  const colors = [
    'Pink',
    'Wine',
    'Camel',
    'All Black',
    'Burgundy'
  ];

  try {
    await pool.query(
      `
      INSERT INTO colors (color)
      SELECT UNNEST($1::text[])
      ON CONFLICT (color) DO NOTHING
      `,
      [colors]
    );

    console.log('Colors added if missing');
  } catch (err) {
    console.error('Error adding colors:', err);
  }
}

export async function addMissingMaterials(pool) {
  const materials = [
    'Imitim lekure'
  ];

  try {
    await pool.query(
      `
      INSERT INTO materials (material)
      SELECT UNNEST($1::text[])
      ON CONFLICT (material) DO NOTHING
      `,
      [materials]
    );

    console.log('Materials added if missing');
  } catch (err) {
    console.error('Error adding materials:', err);
  }
}

export async function addMissingSizes(pool) {
  const sizes = [
    '46'
  ];

  try {
    await pool.query(
      `
      INSERT INTO sizes (size)
      SELECT UNNEST($1::text[])
      ON CONFLICT (size) DO NOTHING
      `,
      [sizes]
    );

    console.log('Sizes added if missing');
  } catch (err) {
    console.error('Error adding sizes:', err);
  }
}

export async function addMissingCategories(pool) {
  const categories = [
    'UGG'
  ];

  try {
    await pool.query(
      `
      INSERT INTO categories (categorie)
      SELECT UNNEST($1::text[])
      ON CONFLICT (categorie) DO NOTHING
      `,
      [categories]
    );

    console.log('categories added if missing');
  } catch (err) {
    console.error('Error adding categories:', err);
  }
}


addMissingColors(pool);
addMissingMaterials(pool);
addMissingSizes(pool);
addMissingCategories(pool);



// populateProducts(pool,["Blue Oversized",2,3,1,1400,10,"Premium cotton fit",true]);
// populateInventory(pool,[2,5,"blue-shirt-1.jpg","cloud_1","blue-shirt-2.jpg","cloud_2","blue-shirt-3.jpg","cloud_3"]);
// populateStocks(pool,[3,4,15,5,20,6,10]);

// deleteProduct(pool,1);

// getProducts(pool);
// getInventory(pool);
// getStocks(pool);


app.get('/products', async (req,res)=>{
  const data = await getProducts(pool,req.query);
  
  res.json(data)
});
app.get('/products/:type', async (req,res)=>{
  let type = req.params.type
  const data = await getValue(pool,type);
  
  res.json(data)
});

app.get('/products/:id/full', async (req, res) => {
  try {
    
    const productId = req.params.id;
    
    // console.log(productId);
    // ---------- PRODUCT INFO ----------
    const productQuery = `
      SELECT
        p.id,
        p.name,

        p.categorie_id,
        cat.categorie AS categorie,

        p.material_id,
        m.material AS material,

        p.gender_id,
        g.gender AS gender,

        p.price,
        p.discount,
        p.description,
        p.inshop,
        p.created_at

      FROM products p

      LEFT JOIN categories cat
        ON cat.id = p.categorie_id

      LEFT JOIN genders g
        ON g.id = p.gender_id

      LEFT JOIN materials m
        ON m.id = p.material_id

      WHERE p.id = $1
    `;

    const productResult = await pool.query(productQuery, [productId]);

    if (productResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Product not found"
      });
    }

    // ---------- VARIANTS + COLORS + SIZES + STOCK ----------
    const variantsQuery = `
      SELECT
        i.id AS variant_id,

        c.id AS color_id,
        c.color AS color,

        i.img1,
        i.img1_id,

        i.img2,
        i.img2_id,

        i.img3,
        i.img3_id,

        s.id AS size_id,
        s.size AS size,

        st.id AS stock_id,
        st.stock

      FROM inventory i

      JOIN colors c
        ON c.id = i.color_id

      LEFT JOIN stocks st
        ON st.variant_id = i.id

      LEFT JOIN sizes s
        ON s.id = st.size_id

      WHERE i.product_id = $1

      ORDER BY i.id, s.id
    `;

    const variantsResult = await pool.query(variantsQuery, [productId]);

    // ---------- GROUP VARIANTS ----------
    const grouped = {};

    variantsResult.rows.forEach(row => {
      if (!grouped[row.variant_id]) {
        grouped[row.variant_id] = {
          variant_id: row.variant_id,
          product_id: row.product_id,

          color_id: row.color_id,
          color: row.color,

          images: [
            {
              image_slot: 0,
              image_id: row.img1_id,
              url: row.img1
            },
            {
              image_slot: 1,
              image_id: row.img2_id,
              url: row.img2
            },
            {
              image_slot: 2,
              image_id: row.img3_id,
              url: row.img3
            }
          ].filter(img => img.url),

          sizes: []
        };
      }

      if (row.size_id) {
        grouped[row.variant_id].sizes.push({
          stock_id: row.stock_id,
          size_id: row.size_id,
          size: row.size,
          stock: row.stock
        });
      }
    });

    // ---------- TOTAL STOCK ----------
    let totalStock = 0;

    Object.values(grouped).forEach(variant => {
      variant.sizes.forEach(size => {
        totalStock += Number(size.stock);
      });
    });

    // ---------- RESPONSE ----------
    res.json({
      success: true,
      data: {
        product: {
          ...productResult.rows[0],
          total_stock: totalStock
        },
        variants: Object.values(grouped)
      }
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      error: "Server error"
    });
  }
});

app.get('/sliderData', async (req,res)=>{
  // console.log('running slider')
  try {
    const result = await pool.query(`
      SELECT * FROM slider_data`);

    res.json(result.rows);

  }catch(err){
    res.status(500).json({ error: err.message });
  }
})
app.get('/fullSliderData',async (req,res)=>{

  try {
    const sliderQuery = `
      SELECT
          sd.id,

          i.id AS inventory_id,

          p.id AS product_id,
          p.name,
          p.price,
          p.discount,
          p.created_at,
          p.categorie_id,

          c.categorie,

          i.img1,
          i.img1_id,

          COALESCE(SUM(s.stock), 0) AS total_stock

      FROM slider_data sd

      JOIN inventory i
          ON sd.variant_id = i.id

      JOIN products p
          ON i.product_id = p.id

      LEFT JOIN categories c
          ON p.categorie_id = c.id

      LEFT JOIN stocks s
          ON s.variant_id = i.id

      GROUP BY
          sd.id,
          i.id,
          p.id,
          c.id

      ORDER BY sd.id DESC;
    `;
    const sliderResult = await pool.query(sliderQuery);
    res.json(sliderResult.rows)

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Server error'
    });
  }
})
app.get('/catalogData', async (req,res)=>{
  // console.log('running catalog')
  try {
    const result = await pool.query(`
      SELECT * FROM catalog_data`);

    res.json(result.rows);

  }catch(err){
    res.status(500).json({ error: err.message });
  }
})
app.get('/fullCatalogData',async (req,res)=>{

  try {
     const catalogQuery = `
      SELECT
          cd.id,

          i.id AS inventory_id,

          p.id AS product_id,
          p.name,
          p.price,
          p.discount,
          p.created_at,
          p.categorie_id,

          c.categorie,

          i.img1,
          i.img1_id,

          COALESCE(SUM(s.stock), 0) AS total_stock

      FROM catalog_data cd

      JOIN inventory i
          ON cd.variant_id = i.id

      JOIN products p
          ON i.product_id = p.id

      LEFT JOIN categories c
          ON p.categorie_id = c.id

      LEFT JOIN stocks s
          ON s.variant_id = i.id

      GROUP BY
          cd.id,
          i.id,
          p.id,
          c.id

      ORDER BY cd.id ASC;
    `;
    const catalogResult = await pool.query(catalogQuery);
    res.json(catalogResult.rows)

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Server error'
    });
  }
})

// inventory =========================================================================================================

const inventoryCache = {
  data: [],
  lastUpdate: null
};

async function rebuildInventoryCache() {
  const query = `
    WITH first_inventory AS (
      SELECT DISTINCT ON (product_id)
        id,
        product_id,
        color_id,
        img1,
        img1_id
      FROM inventory
      ORDER BY product_id, id
    )

    SELECT
      i.id AS inventory_id,
      p.id AS product_id,

      p.name,
      p.price,
      p.discount,
      p.created_at,

      c.id AS categorie_id,
      c.categorie,

      m.id AS material_id,
      m.material,

      g.id AS gender_id,
      g.gender,

      col.id AS color_id,
      col.color,

      i.img1,
      i.img1_id,

      COALESCE(
        json_agg(
          DISTINCT jsonb_build_object(
            'size_id', s.id,
            'size', s.size,
            'stock', st.stock
          )
        ) FILTER (WHERE s.id IS NOT NULL),
        '[]'
      ) AS sizes

    FROM first_inventory i

    JOIN products p
      ON p.id = i.product_id

    LEFT JOIN categories c
      ON c.id = p.categorie_id

    LEFT JOIN materials m
      ON m.id = p.material_id

    LEFT JOIN genders g
      ON g.id = p.gender_id

    LEFT JOIN colors col
      ON col.id = i.color_id

    LEFT JOIN stocks st
      ON st.variant_id = i.id

    LEFT JOIN sizes s
      ON s.id = st.size_id

    WHERE p.inshop = true

    GROUP BY
      i.id,
      i.product_id,
      i.color_id,
      i.img1,
      i.img1_id,

      p.id,
      p.name,
      p.price,
      p.discount,
      p.created_at,

      c.id,
      c.categorie,

      m.id,
      m.material,

      g.id,
      g.gender,

      col.id,
      col.color

    HAVING (
      SELECT COALESCE(SUM(st2.stock),0)
      FROM inventory i2
      LEFT JOIN stocks st2
        ON st2.variant_id = i2.id
      WHERE i2.product_id = p.id
    ) > 0
  `;

  const result = await pool.query(query);

  // console.log('updated the cache');
  // console.log(result.rows);
  
  

  inventoryCache.data = result.rows;
}

async function updateCache() {
  await rebuildInventoryCache();
}

app.get('/inventory', async (req, res) => {
  try {

    if (!inventoryCache.data.length) {
      await rebuildInventoryCache();
    }

    const {
      search,
      categories,
      materials,
      genders,
      sizes,
      colors,
      minPrice,
      maxPrice,
      inStock,
      discount,
      sort,
      page = 1,
      limit = 50
    } = req.query;

    const safeLimit = Math.min(Number(limit) || 50, 100);
    const safePage = Math.max(Number(page) || 1, 1);

    let products = inventoryCache.data.filter(Boolean);

    // console.log(products);
    

    // SEARCH

    if (search) {
      const term = search.toLowerCase().trim();

      products = products.filter(product =>
        product.name?.toLowerCase().includes(term)
      );
    }

    // CATEGORY

    if (categories) {
      const ids = categories
        .split(',')
        .map(Number);

      products = products.filter(product =>
        ids.includes(Number(product.categorie_id))
      );
    }

    // MATERIAL

    if (materials) {
      const ids = materials
        .split(',')
        .map(Number);

      products = products.filter(product =>
        ids.includes(Number(product.material_id))
      );
    }

    // GENDER

    if (genders) {
      const ids = genders
        .split(',')
        .map(Number);

      products = products.filter(product =>
        ids.includes(Number(product.gender_id))
      );
    }

    // COLOR

    if (colors) {
      const ids = colors
        .split(',')
        .map(Number);

      products = products.filter(product =>
        ids.includes(Number(product.color_id))
      );
    }

    // MIN PRICE

    if (minPrice) {
      products = products.filter(product =>
        Number(product.price) >= Number(minPrice)
      );
    }

    // MAX PRICE

    if (maxPrice) {
      products = products.filter(product =>
        Number(product.price) <= Number(maxPrice)
      );
    }

    // DISCOUNT

    if (discount === 'true') {
      products = products.filter(product =>
        Number(product.discount) > 0
      );
    }

    // SIZE

    if (sizes) {
      const ids = sizes
        .split(',')
        .map(Number);

      products = products.filter(product =>
        Array.isArray(product.sizes) &&
        product.sizes.some(size =>
          ids.includes(Number(size.size_id))
        )
      );
    }

    // STOCK

    if (inStock === 'true') {
      products = products.filter(product =>
        Array.isArray(product.sizes) &&
        product.sizes.some(size =>
          Number(size.stock) > 0
        )
      );
    }

    if (inStock === 'false') {
      products = products.filter(product =>
        !product.sizes?.some(size =>
          Number(size.stock) > 0
        )
      );
    }

    // SORTING

    switch (sort) {

      case 'name_asc':
        products.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;

      case 'name_desc':
        products.sort((a, b) =>
          b.name.localeCompare(a.name)
        );
        break;

      case 'price_asc':
        products.sort((a, b) =>
          Number(a.price) - Number(b.price)
        );
        break;

      case 'price_desc':
        products.sort((a, b) =>
          Number(b.price) - Number(a.price)
        );
        break;

      case 'date_asc':
        products.sort((a, b) =>
          new Date(a.created_at) -
          new Date(b.created_at)
        );
        break;

      case 'date_desc':
      default:
        products.sort((a, b) =>
          new Date(b.created_at) -
          new Date(a.created_at)
        );
    }

    const total = products.length;

    const start = (safePage - 1) * safeLimit;

    const paginated = products.slice(
      start,
      start + safeLimit
    );

    // res.set('Cache-Control', 'public, max-age=86400');

    res.json({
      data: paginated,

      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
        hasNextPage: safePage * safeLimit < total,
        hasPrevPage: safePage > 1
      }
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Server error'
    });

  }
});

//await updateCache();














app.get('/orders/:type', async (req,res)=>{
  let type = req.params.type
  const data = await getOrderValues(pool,false);
  
  res.json(data)
});
app.get('/orders-done/:type', async (req,res)=>{
  let type = req.params.type
  const data = await getOrderValues(pool,true);
  
  res.json(data)
});


app.get('/user-orders/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      WITH order_stats AS (
        SELECT
          o.id,
          o.user_name,
          o.user_address,
          o.user_phone,
          o.user_email,
          o.date_created,
          o.created_from,
          o.status,

          p.id AS product_id,
          p.name AS product_name,

          c.id AS color_id,
          c.color,

          i.img1,
          i.img1_id,

          s.id AS size_id,
          s.size,

          oi.quantity,
          oi.price,
          oi.discount

        FROM orders o

        LEFT JOIN order_inventory oi
          ON oi.order_id = o.id

        LEFT JOIN products p
          ON p.id = oi.product_id

        LEFT JOIN inventory i
          ON i.id = oi.variant_id

        LEFT JOIN colors c
          ON c.id = i.color_id

        LEFT JOIN sizes s
          ON s.id = oi.size_id

        WHERE o.id = $1
      )

      SELECT *
      FROM order_stats
      `,
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const firstRow = result.rows[0];

    const order = {
      id: String(firstRow.id),
      username: firstRow.user_name,
      address: firstRow.user_address,
      phone: firstRow.user_phone,
      email: firstRow.user_email,
      date_created: firstRow.date_created,
      created_from: firstRow.created_from,
      status: firstRow.status,

      orders: result.rows.map(row => ({
        product_id: String(row.product_id),
        product_name: row.product_name,

        color_id: String(row.color_id),
        color: row.color,

        img1: row.img1,
        img1_id: row.img1_id,

        size_id: String(row.size_id),
        size: row.size,

        quantity: row.quantity,
        price: row.price,
        discount: row.discount
      }))
    };

    res.json(order);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});



app.get('/orders-inventory', async (req, res) => {
  try {

    const {
      names,
      dates,
      created_from,
      product_names,
      color_id,
      size_id,
      amounts,
      ids,
      statuses,
      returned,
      page = 1,
      limit = 50
    } = req.query;

    let conditions = ['o.done = false'];
    let values = [];
    let i = 1;

    // =========================
    // PAGINATION
    // =========================

    const safeLimit = Math.min(Number(limit) || 50, 100);
    const safePage = Math.max(Number(page) || 1, 1);

    const offset = (safePage - 1) * safeLimit;

    // =========================
    // ORDER ID
    // =========================

    if (ids) {
      conditions.push(`o.id = $${i++}`);
      values.push(ids);
    }

    // =========================
    // USERNAME
    // =========================

    if (names) {
      conditions.push(`o.user_name ILIKE $${i++}`);
      values.push(`%${names}%`);
    }

    // =========================
    // DATE
    // =========================

    if (dates) {
      conditions.push(`DATE(o.date_created) = $${i++}`);
      values.push(dates);
    }

    // =========================
    // CREATED FROM
    // =========================

    if (created_from) {
      conditions.push(`o.created_from ILIKE $${i++}`);
      values.push(`%${created_from}%`);
    }

    // =========================
    // STATUS
    // =========================

    if (statuses) {
      conditions.push(`o.status = $${i++}`);
      values.push(statuses);
    }

    // =========================
    // RETURNED
    // =========================

    if (returned !== undefined && returned !== '') {
      conditions.push(`o.returned = $${i++}`);
      values.push(returned === 'true');
    }

    // =========================
    // PRODUCT NAME
    // =========================

    if (product_names) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          JOIN products p2
            ON p2.id = oi2.product_id
          WHERE oi2.order_id = o.id
          AND p2.name ILIKE $${i++}
        )
      `);

      values.push(`%${product_names}%`);
    }

    // =========================
    // COLOR ID
    // =========================

    if (color_id) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          JOIN inventory i2
            ON i2.id = oi2.variant_id
          WHERE oi2.order_id = o.id
          AND i2.color_id = $${i++}
        )
      `);

      values.push(color_id);
    }

    // =========================
    // SIZE ID
    // =========================

    if (size_id) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          WHERE oi2.order_id = o.id
          AND oi2.size_id = $${i++}
        )
      `);

      values.push(size_id);
    }

    // =========================
    // AMOUNT
    // =========================

    if (amounts) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          WHERE oi2.order_id = o.id
          AND oi2.quantity = $${i++}
        )
      `);

      values.push(amounts);
    }

    // =========================
    // COUNT QUERY
    // =========================

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM orders o
      WHERE ${conditions.join(' AND ')}
    `;

    const countResult = await pool.query(countQuery, values);

    const total = Number(countResult.rows[0].total);

    // =========================
    // ADD PAGINATION VALUES
    // =========================

    values.push(safeLimit);
    values.push(offset);

    // =========================
    // MAIN QUERY
    // =========================

    const query = `
      WITH paginated_orders AS (
        SELECT o.id
        FROM orders o

        WHERE ${conditions.join(' AND ')}

        ORDER BY
          o.status DESC,
          o.date_created ASC

        LIMIT $${i++}
        OFFSET $${i++}
      )

      SELECT
        o.id,
        o.user_name,
        o.user_address,
        o.user_phone,
        o.user_email,
        o.date_created,
        o.created_from,
        o.status,
        o.done,
        o.returned,

        oi.product_id,
        p.name AS product_name,

        oi.variant_id,

        i.color_id,
        c.color,

        i.img1,
        i.img1_id,

        oi.size_id,
        s.size,

        oi.quantity,
        oi.price,
        oi.discount

      FROM paginated_orders po

      JOIN orders o
        ON o.id = po.id

      LEFT JOIN order_inventory oi
        ON oi.order_id = o.id

      LEFT JOIN products p
        ON p.id = oi.product_id

      LEFT JOIN inventory i
        ON i.id = oi.variant_id

      LEFT JOIN colors c
        ON c.id = i.color_id

      LEFT JOIN sizes s
        ON s.id = oi.size_id

      ORDER BY
        o.status DESC,
        o.date_created ASC,
        oi.id ASC
    `;

    const { rows } = await pool.query(query, values);

    // =========================
    // FORMAT DATA
    // =========================

    const ordersMap = new Map();

    for (const row of rows) {

      if (!ordersMap.has(row.id)) {
        ordersMap.set(row.id, {
          id: row.id,
          username: row.user_name,
          address: row.user_address,
          phone: row.user_phone,
          email: row.user_email,
          date_created: row.date_created,
          created_from: row.created_from,
          status: row.status,
          returned: row.returned,
          orders: []
        });
      }

      if (row.product_id) {
        ordersMap.get(row.id).orders.push({
          product_id: row.product_id,
          product_name: row.product_name,

          color_id: row.color_id,
          color: row.color,

          img1: row.img1,
          img1_id: row.img1_id,

          size_id: row.size_id,
          size: row.size,

          quantity: row.quantity,
          price: row.price,
          discount: row.discount
        });
      }
    }

    const formattedOrders = Array.from(ordersMap.values());

    // =========================
    // RESPONSE
    // =========================

    res.status(200).json({
      orders: formattedOrders,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
        hasNextPage: safePage * safeLimit < total,
        hasPrevPage: safePage > 1
      }
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Internal server error'
    });

  }
});

app.get('/orders-inventory-done', async (req, res) => {
  try {

    const {
      names,
      dates,
      created_from,
      product_names,
      color_id,
      size_id,
      amounts,
      ids,
      statuses,
      returned,
      page = 1,
      limit = 50
    } = req.query;

    let conditions = ['o.done = true'];
    let values = [];
    let i = 1;

    // =========================
    // PAGINATION
    // =========================

    const safeLimit = Math.min(Number(limit) || 50, 100);
    const safePage = Math.max(Number(page) || 1, 1);

    const offset = (safePage - 1) * safeLimit;

    // =========================
    // ORDER ID
    // =========================

    if (ids) {
      conditions.push(`o.id = $${i++}`);
      values.push(ids);
    }

    // =========================
    // USERNAME
    // =========================

    if (names) {
      conditions.push(`o.user_name ILIKE $${i++}`);
      values.push(`%${names}%`);
    }

    // =========================
    // DATE
    // =========================

    if (dates) {
      conditions.push(`DATE(o.date_created) = $${i++}`);
      values.push(dates);
    }

    // =========================
    // CREATED FROM
    // =========================

    if (created_from) {
      conditions.push(`o.created_from ILIKE $${i++}`);
      values.push(`%${created_from}%`);
    }

    // =========================
    // STATUS
    // =========================

    if (statuses) {
      conditions.push(`o.status = $${i++}`);
      values.push(statuses);
    }

    // =========================
    // RETURNED
    // =========================

    if (returned !== undefined && returned !== '') {
      conditions.push(`o.returned = $${i++}`);
      values.push(returned === 'true');
    }

    // =========================
    // PRODUCT NAME
    // =========================

    if (product_names) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          JOIN products p2
            ON p2.id = oi2.product_id
          WHERE oi2.order_id = o.id
          AND p2.name ILIKE $${i++}
        )
      `);

      values.push(`%${product_names}%`);
    }

    // =========================
    // COLOR ID
    // =========================

    if (color_id) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          JOIN inventory i2
            ON i2.id = oi2.variant_id
          WHERE oi2.order_id = o.id
          AND i2.color_id = $${i++}
        )
      `);

      values.push(color_id);
    }

    // =========================
    // SIZE ID
    // =========================

    if (size_id) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          WHERE oi2.order_id = o.id
          AND oi2.size_id = $${i++}
        )
      `);

      values.push(size_id);
    }

    // =========================
    // AMOUNT
    // =========================

    if (amounts) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          WHERE oi2.order_id = o.id
          AND oi2.quantity = $${i++}
        )
      `);

      values.push(amounts);
    }

    // =========================
    // COUNT QUERY
    // =========================

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM orders o
      WHERE ${conditions.join(' AND ')}
    `;

    const countResult = await pool.query(countQuery, values);

    const total = Number(countResult.rows[0].total);

    // =========================
    // ADD PAGINATION VALUES
    // =========================

    values.push(safeLimit);
    values.push(offset);

    // =========================
    // MAIN QUERY
    // =========================

    const query = `
      WITH paginated_orders AS (
        SELECT o.id
        FROM orders o

        WHERE ${conditions.join(' AND ')}

        ORDER BY 
          o.date_created DESC,
          o.id DESC

        LIMIT $${i++}
        OFFSET $${i++}
      )

      SELECT
        o.id,
        o.user_name,
        o.user_address,
        o.user_phone,
        o.user_email,
        o.date_created,
        o.created_from,
        o.status,
        o.done,
        o.returned,

        oi.product_id,
        p.name AS product_name,

        oi.variant_id,

        i.color_id,
        c.color,

        i.img1,
        i.img1_id,

        oi.size_id,
        s.size,

        oi.quantity,
        oi.price,
        oi.discount

      FROM paginated_orders po

      JOIN orders o
        ON o.id = po.id

      LEFT JOIN order_inventory oi
        ON oi.order_id = o.id

      LEFT JOIN products p
        ON p.id = oi.product_id

      LEFT JOIN inventory i
        ON i.id = oi.variant_id

      LEFT JOIN colors c
        ON c.id = i.color_id

      LEFT JOIN sizes s
        ON s.id = oi.size_id

      ORDER BY
        o.date_created DESC,
        oi.id ASC
    `;

    const { rows } = await pool.query(query, values);

    // =========================
    // FORMAT DATA
    // =========================

    const ordersMap = new Map();

    for (const row of rows) {

      if (!ordersMap.has(row.id)) {
        ordersMap.set(row.id, {
          id: row.id,
          username: row.user_name,
          address: row.user_address,
          phone: row.user_phone,
          email: row.user_email,
          date_created: row.date_created,
          created_from: row.created_from,
          status: row.status,
          returned: row.returned,
          orders: []
        });
      }

      if (row.product_id) {
        ordersMap.get(row.id).orders.push({
          product_id: row.product_id,
          product_name: row.product_name,

          color_id: row.color_id,
          color: row.color,

          img1: row.img1,
          img1_id: row.img1_id,

          size_id: row.size_id,
          size: row.size,

          quantity: row.quantity,
          price: row.price,
          discount: row.discount
        });
      }
    }

    const formattedOrders = Array.from(ordersMap.values());

    // =========================
    // RESPONSE
    // =========================

    res.status(200).json({
      orders: formattedOrders,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
        hasNextPage: safePage * safeLimit < total,
        hasPrevPage: safePage > 1
      }
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

app.get('/orders/done/export', async (req, res) => {
  try {

    const {
      names,
      dates,
      created_from,
      product_names,
      color_id,
      size_id,
      amounts,
      ids,
      statuses,
      returned,
    } = req.query;

    let conditions = ['o.done = true'];
    let values = [];
    let i = 1;

    // =========================
    // FILTERS
    // =========================

    if (ids) {
      conditions.push(`o.id = $${i++}`);
      values.push(ids);
    }

    if (names) {
      conditions.push(`o.user_name ILIKE $${i++}`);
      values.push(`%${names}%`);
    }

    if (dates) {
      conditions.push(`DATE(o.date_created) = $${i++}`);
      values.push(dates);
    }

    if (created_from) {
      conditions.push(`o.created_from ILIKE $${i++}`);
      values.push(`%${created_from}%`);
    }

    if (statuses) {
      conditions.push(`o.status = $${i++}`);
      values.push(statuses);
    }

    if (returned) {
      conditions.push(`o.returned = $${i++}`);
      values.push(returned);
    }

    if (product_names) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          JOIN products p2
            ON p2.id = oi2.product_id
          WHERE oi2.order_id = o.id
          AND p2.name ILIKE $${i++}
        )
      `);

      values.push(`%${product_names}%`);
    }

    if (color_id) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          JOIN inventory i2
            ON i2.id = oi2.variant_id
          WHERE oi2.order_id = o.id
          AND i2.color_id = $${i++}
        )
      `);

      values.push(color_id);
    }

    if (size_id) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          WHERE oi2.order_id = o.id
          AND oi2.size_id = $${i++}
        )
      `);

      values.push(size_id);
    }

    if (amounts) {
      conditions.push(`
        EXISTS (
          SELECT 1
          FROM order_inventory oi2
          WHERE oi2.order_id = o.id
          AND oi2.quantity = $${i++}
        )
      `);

      values.push(amounts);
    }

    // =========================
    // QUERY
    // =========================

    const query = `
      SELECT
        o.id,
        o.user_name,
        o.user_address,
        o.user_phone,
        o.user_email,
        o.date_created,
        o.created_from,
        o.status,
        o.returned,

        oi.product_id,
        p.name AS product_name,

        i.color_id,
        c.color,

        oi.size_id,
        s.size,

        oi.quantity,
        oi.price,
        oi.discount

      FROM orders o

      LEFT JOIN order_inventory oi
        ON oi.order_id = o.id

      LEFT JOIN products p
        ON p.id = oi.product_id

      LEFT JOIN inventory i
        ON i.id = oi.variant_id

      LEFT JOIN colors c
        ON c.id = i.color_id

      LEFT JOIN sizes s
        ON s.id = oi.size_id

      WHERE ${conditions.join(' AND ')}

      ORDER BY
        o.date_created DESC,
        oi.id ASC
    `;

    const { rows } = await pool.query(query, values);

    // =========================
    // FORMAT LIKE ORIGINAL ROUTE
    // =========================

    const ordersMap = new Map();

    for (const row of rows) {

      if (!ordersMap.has(row.id)) {
        ordersMap.set(row.id, {
          id: row.id,
          username: row.user_name,
          address: row.user_address,
          phone: row.user_phone,
          email: row.user_email,
          date_created: row.date_created,
          created_from: row.created_from,
          status: row.status,
          returned: row.returned,
          orders: []
        });
      }

      if (row.product_id) {

        ordersMap.get(row.id).orders.push({
          product_id: row.product_id,
          product_name: row.product_name,

          color_id: row.color_id,
          color: row.color,

          size_id: row.size_id,
          size: row.size,

          quantity: row.quantity,
          price: row.price,
          discount: row.discount
        });

      }

    }

    const formattedOrders = Array.from(
      ordersMap.values()
    );

    if (formattedOrders.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'There are no orders'
      });
    }

    // res.json(formattedOrders);

    if (!Array.isArray(formattedOrders) || formattedOrders.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'There are no orders'
      });
    }

    const workbook = new ExcelJS.Workbook();

    const templatePath = path.join(
      process.cwd(),
      'files',
      'client_import_packages_template_v2.xlsx'
    );

    await workbook.xlsx.readFile(templatePath);

    const sheet = workbook.getWorksheet(1);

    const startRow = 2;

    // // =========================
    // // FILL DATA
    // // =========================
    formattedOrders.forEach((order, index) => {
      const row = sheet.getRow(startRow + index);

      // Calculate total

      const totalPrice = order.orders.reduce((sum, item) => {
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 0;
        const discount = Number(item.discount) || 0;

        const itemTotal =
          quantity * price - (quantity * price * discount / 100);

        return Math.round(sum + itemTotal);
      }, 0);

      const allNames = order.orders.map(user => user.name).join(' ');
      const orderString = order.orders
        .map(item => `${item.product_name} ${item.color} ${item.size}`)
        .join(', ');

      // Column 1 → order_id
      row.getCell(1).value = `ORD100${order.id}`;

      // Column 4 → username
      row.getCell(4).value = order.username;

      // Column 5 → email
      row.getCell(5).value = order.email;

      // Column 6 → address
      row.getCell(6).value = order.address;

      // Column 8 → phone
      row.getCell(8).value = order.phone;

      // Column 11 → Product names
      row.getCell(11).value = `${orderString} NUK LEJOHET PROVA`;

      // Column 15 → total price
      row.getCell(15).value = totalPrice;

      // Column 17 → total price
      row.getCell(17).value = 1;

      // Column 18 → total price
      // console.log(order);
      
      if(order.returned){
        row.getCell(18).value = 1;
      }else{
        row.getCell(18).value = 0;
      }

      // Column 19 → total price
      row.getCell(19).value = 1;

      // Column 20 → total price
      row.getCell(20).value = 1;

      row.commit();
    });

    // =========================
    // SEND FILE
    // =========================
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    const now = new Date();
    const timestamp = [
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
      now.getFullYear()
    ].join('-') + '-' +
    [
      String(now.getHours()).padStart(2, '0'),
      String(now.getMinutes()).padStart(2, '0')
    ].join('_');

    res.setHeader(
      'Content-Disposition',
      `attachment; filename=orders-${timestamp}.xlsx`
    );

    await workbook.xlsx.write(res);

    res.end();
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: 'Internal server error'
    });
  }
});




app.get('/recommended-products', async (req, res) => {
  try {

    const {
      product_id,
      gender_id,
      categorie_id,
      material_id,
      limit = 20
    } = req.query;

    const sql = `
      WITH scored_products AS (
        SELECT
          p.id,
          i.id AS inventory_id,

          p.name,
          p.price,
          p.discount,
          p.created_at,

          p.categorie_id,
          c.categorie,

          p.gender_id,
          g.gender,

          p.material_id,
          m.material,

          i.img1,
          i.img1_id,

          COALESCE(SUM(st.stock), 0) AS total_stock,

          /*
            SCORING SYSTEM
          */

          (
            CASE
              WHEN p.gender_id = $2 THEN 50
              ELSE 0
            END

            +

            CASE
              WHEN p.categorie_id = $3 THEN 30
              ELSE 0
            END

            +

            CASE
              WHEN p.material_id = $4 THEN 20
              ELSE 0
            END

          ) AS score

        FROM products p

        LEFT JOIN categories c
          ON c.id = p.categorie_id

        LEFT JOIN genders g
          ON g.id = p.gender_id

        LEFT JOIN materials m
          ON m.id = p.material_id

        LEFT JOIN inventory i
          ON i.product_id = p.id

        LEFT JOIN stocks st
          ON st.variant_id = i.id

        WHERE
          p.inshop = true
          AND p.id != $1

        GROUP BY
          p.id,
          i.id,
          c.categorie,
          g.gender,
          m.material
      )

      SELECT
        id,
        inventory_id,
        id AS product_id,

        name,
        price,
        discount,
        created_at,

        categorie_id,
        categorie,

        img1,
        img1_id,

        total_stock

      FROM scored_products

      /*
        IMPORTANT:
        IF THERE AREN'T ENOUGH PERFECT MATCHES,
        FILL WITH LOWER SCORE PRODUCTS
      */

      ORDER BY
        score DESC,
        RANDOM()

      LIMIT $5
    `;

    const values = [
      product_id || 0,
      gender_id || null,
      categorie_id || null,
      material_id || null,
      Number(limit)
    ];

    const { rows } = await pool.query(sql, values);

    res.status(200).json(rows);

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: 'Internal server error'
    });
  }
});



app.put('/orders/:id/done', async (req, res) => {
  try {

    const { id } = req.params;

    const sql = `
      UPDATE orders
      SET done = true
      WHERE id = $1 AND done = false
      RETURNING id, done;
    `;

    const result = await pool.query(sql, [id]);

    // nothing updated
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or already done'
      });
    }

    return res.json({
      success: true,
      order: result.rows[0]
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false
    });
  }
});


app.get('/sales-data', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM sales_data
    `);

    res.json(result.rows[0] || null);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sales data'
    });
  }
});






// SELECT *
// FROM products
// ORDER BY featured DESC, RANDOM();
//random but condenced







































app.post('/addProduct',  upload.any(), async (req,res)=>{
  // console.log(req.body);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const data = getRequestData(req);
    const filesMap = mapFiles(req.files);

    const productId = await createProduct(client, data.product);

    for (const variant of data.variants) {
      await createVariant(client, productId, variant, filesMap);
    }

    await client.query("COMMIT");
    await updateCache();

    res.json({
      success: true,
      product_id: productId
    });

  } catch (error) {
    await client.query('ROLLBACK');

    res.status(500).json({
      success: false,
      error: error.message
    });
  } finally {
    client.release();
  }
})


function getRequestData(req) {
  return JSON.parse(req.body.data);
}

function mapFiles(files = []) {
  const result = {};

  for (const file of files) {
    result[file.fieldname] = file;
  }

  return result;
}

async function createProduct(client, product) {
  const sql = `
    INSERT INTO products
    (name,categorie_id,material_id,gender_id,price,discount,description,inshop)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    RETURNING id
  `;

  const values = [
    product.name,
    product.categorie_id,
    product.material_id,
    product.gender_id,
    product.price,
    product.discount,
    product.description,
    product.inshop
  ];

  const result = await client.query(sql, values);

  return result.rows[0].id;
}

async function createVariant(client, productId, variant, filesMap) {
  const images = await prepareImages(variant.images, filesMap);

  const variantId = await insertInventory(
    client,
    productId,
    variant.color_id,
    images
  );

  await insertStocks(client, variantId, variant.sizes);
}

async function prepareImages(images, filesMap) {
  const result = [];

  for (const img of images) {

    if (img.type === "url") {
      result.push({
        url: img.value,
        id: img.public_id || null
      });
    }

    if (img.type === "file") {
      const file = filesMap[img.value];
      
      const uploaded = await uploadToCloudinary(file);

      result.push({
        url: uploaded.url,
        id: uploaded.id
      });
    }
  }

  return result;
}

async function insertInventory(client, productId, colorId, images) {
  const sql = `
    INSERT INTO inventory
    (product_id,color_id,img1,img1_id,img2,img2_id,img3,img3_id)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    RETURNING id
  `;

  const values = [
    productId,
    colorId,

    images[0]?.url || null,
    images[0]?.id || null,

    images[1]?.url || null,
    images[1]?.id || null,

    images[2]?.url || null,
    images[2]?.id || null
  ];

  const result = await client.query(sql, values);

  return result.rows[0].id;
}

async function insertStocks(client, variantId, sizes) {
  for (const size of sizes) {
    await client.query(
      `
      INSERT INTO stocks (variant_id,size_id,stock)
      VALUES ($1,$2,$3)
      `,
      [variantId, size.size_id, size.stock]
    );
  }
}

async function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "test"
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          id: result.public_id
        });
      }
    );

    streamifier.createReadStream(file.buffer).pipe(stream);
  });
}

app.post('/sliderData', async (req,res)=>{
  // console.log('trying to add data');
  
  let response = await insertWithLimit('slider_data',req.body,15);

  res.json({success:true})
})
app.post('/catalogData', async (req,res)=>{
  // console.log('trying to add data');
  
  let response = await insertWithLimit('catalog_data',req.body,15);
  
  res.json({success:true})
})

async function insertWithLimit(table, values, limit = 15) {
  try{
    await pool.query(
    `INSERT INTO ${table} (product_id, variant_id) VALUES ($1, $2)`,
    values
  );

  await pool.query(`
    DELETE FROM ${table}
    WHERE id IN (
      SELECT id FROM ${table}
      ORDER BY id DESC
      OFFSET ${limit}
    )
  `);
    return true
  }catch(err){
    return err;
  }
}


app.post('/cart/products', async (req, res) => {
  try {
    const items = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({
        error: 'Items array is required'
      });
    }

    if (items.length === 0) {
      return res.json([]);
    }

    const values = [];

    const placeholders = items
      .map((item, index) => {
        values.push(item.variant_id, item.size_id);

        return `($${index * 2 + 1}, $${index * 2 + 2})`;
      })
      .join(',');

    const query = `
      SELECT
        p.id AS product_id,
        p.name,

        p.price,
        p.discount,

        p.created_at,

        i.id AS variant_id,

        c.color,

        i.img1,
        i.img1_id,

        s.size_id,
        sz.size,

        s.stock

      FROM products p

      JOIN inventory i
        ON i.product_id = p.id

      JOIN colors c
        ON c.id = i.color_id

      JOIN stocks s
        ON s.variant_id = i.id

      JOIN sizes sz
        ON sz.id = s.size_id

      WHERE (i.id, s.size_id) IN (${placeholders})
    `;

    const result = await pool.query(query, values);

    res.json(result.rows);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: 'Server error'
    });
  }
});


//=================================================================================================================================

// app.post('/orders', async (req, res) => {
//   const client = await pool.connect();

//   try {
//     const {
//       order,
//       items
//     } = req.body;

//     // order = object
//     // items = array of objects

//     if (!order || !Array.isArray(items) || items.length === 0) {
//       return res.status(400).json({
//         error: 'Invalid data'
//       });
//     }

//     await client.query('BEGIN');

//     // ---------------- CREATE ORDER ----------------

//     // console.log(order,'line 3075');
    

//     const orderQuery = `
//       INSERT INTO orders (
//         user_name,
//         user_address,
//         user_phone,
//         user_email,
//         created_from,
//         returned
//       )
//       VALUES ($1, $2, $3, $4, $5, $6)
//       RETURNING *
//     `;

//     const orderValues = [
//       order.user_name,
//       order.user_address,
//       order.user_phone,
//       order.user_email,
//       order.created_from,
//       order.returned
//     ];

//     const orderResult = await client.query(
//       orderQuery,
//       orderValues
//     );

//     const createdOrder = orderResult.rows[0];

//     // ---------------- INSERT ORDER ITEMS ----------------

//     for (const item of items) {

//       const itemQuery = `
//         INSERT INTO order_inventory (
//           order_id,
//           product_id,
//           variant_id,
//           size_id,
//           quantity,
//           price,
//           discount
//         )
//         VALUES ($1, $2, $3, $4, $5, $6, $7)
//       `;

//       const itemValues = [
//         createdOrder.id,
//         item.product_id,
//         item.variant_id,
//         item.size_id,
//         item.quantity,
//         item.price,
//         item.discount || 0
//       ];

//       await client.query(itemQuery, itemValues);

//       // OPTIONAL STOCK UPDATE

//       await client.query(
//         `
//         UPDATE stocks
//         SET stock = stock - $1
//         WHERE variant_id = $2
//         AND size_id = $3
//         `,
//         [
//           item.quantity,
//           item.variant_id,
//           item.size_id
//         ]
//       );
//     }

//     const total = items.reduce((sum, item) => {
//       const price = Number(item.price);
//       const discount = Number(item.discount || 0);

//       const discountedPrice =
//         price - (price * discount / 100);

//       return sum + (discountedPrice * item.quantity);
//     }, 0);

//     console.log(order.user_email == '/');
//     if(order.user_email != '/' && order.user_email != ''){
//       await resend.emails.send({
//         from: 'BS Shoes <orders@bsshoes.com>',
//         to: order.user_email,
//         subject: `Porosia #ORD100${createdOrder.id} u krye me sukses`,
//         html: `
//           <!DOCTYPE html>
//             <html lang="sq">
//             <head>
//               <meta charset="UTF-8">
//               <meta name="viewport" content="width=device-width,initial-scale=1">
//               <title>Konfirmimi i porosise</title>
//             </head>
//             <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;">
//               <table style='border-radius:4px;'  width="100%" cellpadding="0" cellspacing="0">
//                 <tr>
//                   <td align="center" style="padding:40px 20px;">
//                     <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;">
                      
//                       <tr>
//                         <td style="background:rgb(122, 48, 48);color:#fff;padding:20px;text-align:center; border-radius:8px 8px 0px 0px;">
//                           <h1 style="margin:0;">Konfirmimi i porosise #ORD100${createdOrder.id}</h1>
//                         </td>
//                       </tr>

//                       <tr style='color:rgb(61, 61, 61)'>
//                         <td style="padding:30px;">
//                           <p>Pershendetje ${order.user_name},</p>

//                           <p>Faleminderit per Blerjen. Porosia u krye me sukses.</p>

//                           <h3>Informacioni i prorosise</h3>

//                           <table width="100%" cellpadding="10" cellspacing="0">
//                             <tr>
//                               <td><strong>Kodi i prorosise</strong></td>
//                               <td>ORD100${createdOrder.id}</td>
//                             </tr>

//                             <tr>
//                               <td><strong>Totali</strong></td>
//                               <td>${total.toFixed(2)} Lek</td>
//                             </tr>

//                             <tr>
//                               <td><strong>Telefon</strong></td>
//                               <td>${order.user_phone}</td>
//                             </tr>

//                             <tr>
//                               <td><strong>Adresa</strong></td>
//                               <td>${order.user_address}</td>
//                             </tr>
//                           </table>

//                           <div style="margin-top:30px;text-align:center;">
//                             <a
//                               href="https://maycom.click/"
//                               style="
//                                 background:rgb(122, 48, 48);
//                                 color:#fff;
//                                 text-decoration:none;
//                                 padding:12px 24px;
//                                 border-radius:4px;
//                                 display:inline-block;
//                               "
//                             >
//                               Shko tek faqja
//                             </a>
//                           </div>
//                         </td>
//                       </tr>

//                     </table>
//                   </td>
//                 </tr>
//               </table>
//               <hr style="margin-top:30px">

//               <p style="font-size:12px;color:#666;text-align:center;">
//               BS Shoes<br>
//               https://maycom.click<br>
//               Kontakt: bs.shoes.al@gmail.com
//               </p>
//             </body>
//             </html>
//         `,
//         text: `
//           Pershendetje ${order.user_name},

//           Faleminderit per blerjen.

//           Porosia juaj u krye me sukses.

//           Kodi: ORD100${createdOrder.id}
//           Totali: ${total.toFixed(2)} Lek
//           Telefon: ${order.user_phone}
//           Adresa: ${order.user_address}

//           BS Shoes
//           Website: https://maycom.click
//           Kontakt: bs.shoes.al@gmail.com
          
//           `
//       });
//     }
    
    

//     await client.query('COMMIT');
//     await updateCache();

//     res.status(201).json({
//       message: 'Order created',
//       order: createdOrder
//     });

//   } catch (error) {

//     await client.query('ROLLBACK');

//     console.error(error);

//     res.status(500).json({
//       error: 'Server error'
//     });

//   } finally {
//     client.release();
//   }
// });


app.post('/orders', async (req, res) => {
  const client = await pool.connect();

  try {
    const { order, items } = req.body;

    if (!order || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: 'Invalid data'
      });
    }

    // let ip =
    //   req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
    //   req.socket.remoteAddress;

    // if (ip.startsWith("::ffff:")) {
    //   ip = ip.substring(7);
    // }


    // if (ip !== "::1" && ip !== "127.0.0.1") {
    //   try {
    //     // const { data } = await axios.get(
    //     //   `https://ipinfo.io/lite/${ip}/json?token=${process.env.IPINFO_TOKEN}`
    //     // );
    //     console.log(process.env.IPINFO_TOKEN);
        
    //     const { data } = await axios.get(
    //       `https://ipinfo.io/lite/${ip}/json?token=${process.env.IPINFO_TOKEN}`
    //     );

    //     console.log(data.country);
        
    //     if (!data.country || data.country !== "AL") {
    //       return res.status(400).json({
    //         success: false,
    //         message: "Orders are only available within Albania."
    //       });
    //     }
    //   } catch (err) {
    //     console.error("IP lookup failed:", err.response?.data || err.message);
    //   }
    // }

    await client.query('BEGIN');

    // ---------------- STOCK VALIDATION ----------------

    for (const item of items) {

      // quantity validation
      if(item.quantity <= 0){
        await client.query('ROLLBACK');

        return res.status(400).json({
          success:false,
          message:'Invalid quantity'
        });
      }

      const stockCheck = await client.query(
      `
      SELECT stock
      FROM stocks
      WHERE variant_id = $1
      AND size_id = $2
      FOR UPDATE
      `,
      [
        item.variant_id,
        item.size_id
      ]);

      // no stock row found
      if(stockCheck.rows.length === 0){

        await client.query('ROLLBACK');

        return res.status(400).json({
          success:false,
          message:'Out of stock'
        });
      }

      const currentStock = stockCheck.rows[0].stock;

      // stock not enough
      if(currentStock <= 0 || currentStock < item.quantity){

        await client.query('ROLLBACK');

        return res.status(400).json({
          success:false,
          message:'Out of stock'
        });
      }
    }

    // ---------------- CREATE ORDER ----------------

    const orderQuery = `
      INSERT INTO orders (
        user_name,
        user_address,
        user_phone,
        user_email,
        created_from,
        returned
      )
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING *
    `;

    const orderValues = [
      order.user_name,
      order.user_address,
      order.user_phone,
      order.user_email,
      order.created_from,
      order.returned
    ];

    const orderResult = await client.query(
      orderQuery,
      orderValues
    );

    const createdOrder = orderResult.rows[0];

    // ---------------- CREATE ITEMS + UPDATE STOCK ----------------

    for(const item of items){

      await client.query(
      `
      INSERT INTO order_inventory (
        order_id,
        product_id,
        variant_id,
        size_id,
        quantity,
        price,
        discount
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      `,
      [
        createdOrder.id,
        item.product_id,
        item.variant_id,
        item.size_id,
        item.quantity,
        item.price,
        item.discount || 0
      ]);

      await client.query(
      `
      UPDATE stocks
      SET stock = stock - $1
      WHERE variant_id = $2
      AND size_id = $3
      `,
      [
        item.quantity,
        item.variant_id,
        item.size_id
      ]);
    }

    await client.query('COMMIT');

    const total = items.reduce((sum, item) => {
      const price = Number(item.price);
      const discount = Number(item.discount || 0);

      const discountedPrice =
        price - (price * discount / 100);

      return sum + (discountedPrice * item.quantity);
    }, 0);

    // console.log(order.user_email == '/');
    if(order.user_email != '/' && order.user_email != ''){
      await resend.emails.send({
        from: 'BS Shoes <orders@bsshoes.com>',
        to: order.user_email,
        subject: `Porosia #ORD100${createdOrder.id} u krye me sukses`,
        html: `
          <!DOCTYPE html>
            <html lang="sq">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width,initial-scale=1">
              <title>Konfirmimi i porosise</title>
            </head>
            <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;">
              <table style='border-radius:4px;'  width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:40px 20px;">
                    <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;">
                      
                      <tr>
                        <td style="background:rgb(122, 48, 48);color:#fff;padding:20px;text-align:center; border-radius:8px 8px 0px 0px;">
                          <h1 style="margin:0;">Konfirmimi i porosise #ORD100${createdOrder.id}</h1>
                        </td>
                      </tr>

                      <tr style='color:rgb(61, 61, 61)'>
                        <td style="padding:30px;">
                          <p>Pershendetje ${order.user_name},</p>

                          <p>Faleminderit per Blerjen. Porosia u krye me sukses.</p>

                          <h3>Informacioni i prorosise</h3>

                          <table width="100%" cellpadding="10" cellspacing="0">
                            <tr>
                              <td><strong>Kodi i prorosise</strong></td>
                              <td>ORD100${createdOrder.id}</td>
                            </tr>

                            <tr>
                              <td><strong>Totali</strong></td>
                              <td>${total.toFixed(2)} Lek</td>
                            </tr>

                            <tr>
                              <td><strong>Telefon</strong></td>
                              <td>${order.user_phone}</td>
                            </tr>

                            <tr>
                              <td><strong>Adresa</strong></td>
                              <td>${order.user_address}</td>
                            </tr>
                          </table>

                          <div style="margin-top:30px;text-align:center;">
                            <a
                              href="https://maycom.click/"
                              style="
                                background:rgb(122, 48, 48);
                                color:#fff;
                                text-decoration:none;
                                padding:12px 24px;
                                border-radius:4px;
                                display:inline-block;
                              "
                            >
                              Shko tek faqja
                            </a>
                          </div>
                        </td>
                      </tr>

                    </table>
                  </td>
                </tr>
              </table>
              <hr style="margin-top:30px">

              <p style="font-size:12px;color:#666;text-align:center;">
              BS Shoes<br>
              https://maycom.click<br>
              Kontakt: bs.shoes.al@gmail.com
              </p>
            </body>
            </html>
        `,
        text: `
          Pershendetje ${order.user_name},

          Faleminderit per blerjen.

          Porosia juaj u krye me sukses.

          Kodi: ORD100${createdOrder.id}
          Totali: ${total.toFixed(2)} Lek
          Telefon: ${order.user_phone}
          Adresa: ${order.user_address}

          BS Shoes
          Website: https://maycom.click
          Kontakt: bs.shoes.al@gmail.com
          
          `
      });
    }


    await updateCache();

    return res.status(201).json({
      success:true,
      message:'Order created',
      order:createdOrder
    });

  } catch(error){

    await client.query('ROLLBACK');

    console.error(error);

    return res.status(500).json({
      success:false,
      message:'Server error'
    });

  } finally {
    client.release();
  }
});




//=================================================================================================================================










































app.delete('/variants/:id',async(req,res)=>{
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const variantId = req.params.id;
    await deleteVariant(client, variantId);

    await client.query("COMMIT");
    await updateCache();

    res.json({ success: true });

  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: err.message });
  }finally{
    client.release();
  }
})

app.delete("/products", async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const ids = req.body.ids;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.json({
        success: true,
        deleted: 0,
        message: "No products selected"
      });
      return;
    }

    await deleteMultipleProducts(client, ids);

    await client.query("COMMIT");
    await updateCache();

    res.json({
      success: true,
      deleted: ids.length
    });

  } catch (err) {
    await client.query("ROLLBACK");

    res.status(500).json({
      success: false,
      error: err.message
    });

  } finally {
    client.release();
  }
});



async function deleteVariant(client, variantId) {
  const result = await client.query(`
    SELECT img1_id, img2_id, img3_id
    FROM inventory
    WHERE id = $1
  `, [variantId]);

  if (!result.rows.length) {
    throw new Error("Variant not found");
  }

  const variant = result.rows[0];

  await deleteCloudinaryImages([
    variant.img1_id,
    variant.img2_id,
    variant.img3_id
  ]);

  await client.query(`
    DELETE FROM inventory
    WHERE id = $1
  `, [variantId]);
}

async function deleteMultipleProducts(client, ids) {

  // 1. get cloudinary image ids
  const result = await client.query(`
    SELECT img1_id, img2_id, img3_id
    FROM inventory
    WHERE product_id = ANY($1)
  `, [ids]);

  const imageIds = [];

  for (const row of result.rows) {
    if (row.img1_id) imageIds.push(row.img1_id);
    if (row.img2_id) imageIds.push(row.img2_id);
    if (row.img3_id) imageIds.push(row.img3_id);
  }

  // 2. delete cloudinary
  if (imageIds.length) {
    await cloudinary.api.delete_resources(imageIds);
  }

  // 3. delete products (cascade handles rest)
  await client.query(`
    DELETE FROM products
    WHERE id = ANY($1)
  `, [ids]);
}

async function deleteCloudinaryImages(ids) {
  for (const id of ids) {
    if (id) {
      await cloudinary.uploader.destroy(id);
    }
  }
}


















app.put("/products/:id", upload.any(), async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productId = req.params.id;
    const data = JSON.parse(req.body.data);
    const filesMap = mapFiles(req.files);

    await updateProductInfo(client, productId, data.product);

    for (const variant of data.variants) {
      await saveVariant(client, productId, variant, filesMap);
    }

    await client.query("COMMIT");
    await updateCache();

    res.json({ success: true });

  } catch (err) {
    await client.query("ROLLBACK");

    res.status(500).json({
      success: false,
      error: err.message
    });

  } finally {
    client.release();
  }
});

async function updateProductInfo(client, productId, product) {
  await client.query(`
    UPDATE products
    SET
      name=$1,
      categorie_id=$2,
      material_id=$3,
      gender_id=$4,
      price=$5,
      discount=$6,
      description=$7,
      inshop=$8,
      updated_at=NOW()
    WHERE id=$9
  `, [
    product.name,
    product.categorie_id,
    product.material_id,
    product.gender_id,
    product.price,
    product.discount,
    product.description,
    product.inshop,
    productId
  ]);
}

async function saveVariant(client, productId, variant, filesMap) {

  let variantId = variant.variant_id;

  const images = await prepareUpdateImages(client, variantId, variant.images, filesMap);

  if (variantId) {
    await client.query(`
      UPDATE inventory
      SET
        color_id=$1,
        img1=$2, img1_id=$3,
        img2=$4, img2_id=$5,
        img3=$6, img3_id=$7
      WHERE id=$8
    `, [
      variant.color_id,

      images[0].url, images[0].id,
      images[1].url, images[1].id,
      images[2].url, images[2].id,

      variantId
    ]);
  } else {
    const result = await client.query(`
      INSERT INTO inventory
      (product_id,color_id,img1,img1_id,img2,img2_id,img3,img3_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id
    `, [
      productId,
      variant.color_id,

      images[0].url, images[0].id,
      images[1].url, images[1].id,
      images[2].url, images[2].id
    ]);

    variantId = result.rows[0].id;
  }

  await saveStocks(client, variantId, variant.sizes);
}

async function prepareUpdateImages(client, variantId, images, filesMap) {
  const result = [];

  for (const img of images) {

    // uploaded new file
    if (img.type === "file") {
      const file = filesMap[img.value];

      const uploaded = await updateCloudinary(file);

      result.push({
        url: uploaded.url,
        id: uploaded.id
      });

      continue;
    }

    // keep old or empty
    result.push({
      url: img.value || "",
      id: img.image_id || ""
    });
  }

  return result;
}

async function saveStocks(client, variantId, sizes) {
  

  for (const size of sizes) {

    if (size.stock_id) {
      const query = `
        UPDATE stocks
        SET stock=$1
        WHERE id=$2
      `;

      // console.log('[DEBUG UPDATE TARGET]', {
      //   stock_id: size.stock_id,
      //   stock: size.stock
      // });

      const params = [size.stock, size.stock_id];

      // console.log('[saveStocks] Running UPDATE query', { query, params });
      const result = await client.query(query, params);
      // console.log('[saveStocks] UPDATE success', {
      //   rowCount: result.rowCount
      // });

    } else {
      await client.query(`
        INSERT INTO stocks (variant_id,size_id,stock)
        VALUES ($1,$2,$3)
      `, [
        variantId,
        size.size_id,
        size.stock
      ]);
    }
  }
}

async function updateCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "test"
      },
      (error,result)=>{
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          id: result.public_id
        });
      }
    );

    streamifier.createReadStream(file.buffer).pipe(stream);
  })
}






app.put('/orders/status', async (req, res) => {

  const client = await pool.connect();

  try {
    const { ids, status } = req.body;
    // console.log(ids,status);
    

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ids array'
      });
    }

    const statusMap = {
      downloaded: 1,
      checked: 2,
      scanned: 3,
      returned: 4,
    };

    const statusValue = statusMap[status];

    if (!statusValue) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    await client.query('BEGIN');

    const query = `
      UPDATE orders
      SET status = $1
      WHERE id = ANY($2::bigint[])
      RETURNING id, status
    `;

    const values = [statusValue, ids];

    const result = await client.query(query, values);

    await client.query('COMMIT');

    res.json({
      success: true,
      updated: result.rows.length,
      orders: result.rows
    });

  } catch (error) {
    console.error(error);

    await client.query('ROLLBACK');

    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  } finally {
    client.release();
  }
});

app.put('/orders-add/status', async (req, res) => {

  const client = await pool.connect();

  try {
    const { ids, status } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ids array'
      });
    }

    const statusMap = {
      downloaded: 1,
      checked: 2,
      scanned: 3,
      returned: 4,
    };

    const statusValue = statusMap[status];

    if (!statusValue) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    await client.query('BEGIN');

    if (statusValue === 4) {
      await client.query(`
        UPDATE stocks s
        SET stock = s.stock + oi.quantity
        FROM order_inventory oi
        WHERE oi.order_id = ANY($1::bigint[])
          AND s.variant_id = oi.variant_id
          AND s.size_id = oi.size_id
      `, [ids]);
    }

    const query = `
      UPDATE orders
      SET status = $1
      WHERE id = ANY($2::bigint[])
      RETURNING id, status
    `;

    const values = [statusValue, ids];

    const result = await client.query(query, values);

    await client.query('COMMIT');
    await updateCache();

    res.json({
      success: true,
      updated: result.rows.length,
      orders: result.rows
    });

  } catch (error) {
    console.error(error);

    await client.query('ROLLBACK');

    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  } finally {
    client.release();
  }
});

app.post('/orders/export', async (req, res) => {
  try {
    const orders = req.body;

    // console.log(orders);
    

    // Validate
    if (!Array.isArray(orders) || orders.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Orders are required'
      });
    }

    // =========================
    // LOAD TEMPLATE
    // =========================
    const workbook = new ExcelJS.Workbook();

    const templatePath = path.join(
      process.cwd(),
      'files',
      'client_import_packages_template_v2.xlsx'
    );

    await workbook.xlsx.readFile(templatePath);

    const sheet = workbook.getWorksheet(1);

    const startRow = 2;

    // =========================
    // FILL DATA
    // =========================
    orders.forEach((order, index) => {
      const row = sheet.getRow(startRow + index);

      // Calculate total
      const totalPrice = order.orders.reduce((sum, item) => {
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 0;
        const discount = Number(item.discount) || 0;

        const itemTotal =
          quantity * price - (quantity * price * discount / 100);

        return Math.round(sum + itemTotal);
      }, 0);

      // const allNames = order.orders.map(user => user.name).join(' ');
      // const orderString = order.orders
      //   .map(item => `${item.product_name} ${item.color} ${item.size}`)
      //   .join(', ');

      const orderString = order.orders
      .map(item => {
        const qty = Number(item.quantity) || 0;
        const sizes = Array(qty).fill(item.size).join(' ');

        return `${item.product_name} ${item.color} ${sizes}`;
      })
      .join(', ');

      // Column 1 → order_id
      row.getCell(1).value = `ORD100${order.id}`;

      // Column 4 → username
      row.getCell(4).value = order.username;

      // Column 5 → email
      row.getCell(5).value = order.email;

      // Column 6 → address
      row.getCell(6).value = order.address;

      // Column 8 → phone
      row.getCell(8).value = order.phone;

      // Column 11 → Product names
      row.getCell(11).value = `${orderString} NUK LEJOHET PROVA`;

      // Column 15 → total price
      row.getCell(15).value = totalPrice;

      // Column 17 → total price
      row.getCell(17).value = 1;

      if(order.returned){
        row.getCell(18).value = 1;
      }else{
        row.getCell(18).value = 0;
      }

      // Column 19 → total price
      row.getCell(19).value = 1;

      // Column 20 → total price
      row.getCell(20).value = 1;

      row.commit();
    });

    // =========================
    // SEND FILE
    // =========================
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    const now = new Date();
    const timestamp = [
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
      now.getFullYear()
    ].join('-') + '-' +
    [
      String(now.getHours()).padStart(2, '0'),
      String(now.getMinutes()).padStart(2, '0')
    ].join('_');

    res.setHeader(
      'Content-Disposition',
      `attachment; filename=orders-${timestamp}.xlsx`
    );

    await workbook.xlsx.write(res);

    res.end();

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false
    });
  }
});



app.post('/orders/import-ids', upload.single('file'),async (req, res) => {

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Excel file is required'
        });
      }

      const workbook = new ExcelJS.Workbook();

      // load excel file buffer
      await workbook.xlsx.load(req.file.buffer);

      // first worksheet
      const sheet = workbook.getWorksheet(1);

      if (!sheet) {
        return res.status(400).json({
          success: false,
          message: 'Worksheet not found'
        });
      }

      const ids = [];

      // skip first row (headers)
      sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        const valueId = row.getCell(1).value;
        const value = Number(String(valueId).replace('ORD100', ''));
        //ORD1008
        if (
          value !== null &&
          value !== undefined &&
          value !== ''
        ) {
          ids.push(Number(value));
        }
      });

      return res.json({
        success: true,
        ids
      });

    } catch (err) {
      console.error(err);

      return res.status(500).json({
        success: false
      });
    }
  }
);


app.post('/inventory/by-variants', async (req, res) => {
  try {
    const { variant_ids } = req.body;

    if (!Array.isArray(variant_ids) || variant_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'variant_ids required'
      });
    }

    const query = `
      SELECT
          i.id AS variant_id,

          p.id AS product_id,
          p.name,
          p.price,
          p.discount,
          p.description,
          p.inshop,
          p.created_at,

          c.categorie,
          g.gender,
          m.material,

          clr.color,

          i.img1,
          i.img2,
          i.img3,

          COALESCE(
              json_agg(
                  json_build_object(
                      'size_id', s.id,
                      'size', s.size,
                      'stock', st.stock
                  )
              ) FILTER (WHERE s.id IS NOT NULL),
              '[]'
          ) AS stocks

      FROM inventory i

      JOIN products p
          ON p.id = i.product_id

      LEFT JOIN categories c
          ON c.id = p.categorie_id

      LEFT JOIN genders g
          ON g.id = p.gender_id

      LEFT JOIN materials m
          ON m.id = p.material_id

      LEFT JOIN colors clr
          ON clr.id = i.color_id

      LEFT JOIN stocks st
          ON st.variant_id = i.id

      LEFT JOIN sizes s
          ON s.id = st.size_id

      WHERE i.id = ANY($1::BIGINT[])

      GROUP BY
          i.id,
          p.id,
          c.categorie,
          g.gender,
          m.material,
          clr.color
    `;

    const result = await pool.query(query, [variant_ids]);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false
    });
  }
});




app.put('/sales-data', upload.single('image'), async (req, res) => {
    const client = await pool.connect();

    try {
      const { field, text } = req.body;

      const num = Number(field);

      if (![1, 2, 3, 4].includes(num)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid field'
        });
      }

      await client.query('BEGIN');

      let result = await client.query(`
        SELECT *
        FROM sales_data
        LIMIT 1
      `);

      if (!result.rows.length) {
        result = await client.query(`
          INSERT INTO sales_data DEFAULT VALUES
          RETURNING *
        `);
      }

      const current = result.rows[0];

      let imageUrl = current[`image${num}`];
      let imageId = current[`image${num}_id`];

      // Only upload if a new file was sent
      if (req.file) {

        // Delete old image from Cloudinary
        if (imageId) {
          try {
            await cloudinary.uploader.destroy(imageId);
          } catch (err) {
            console.error('Cloudinary delete error:', err);
          }
        }

        const uploaded = await updateCloudinary(req.file);

        imageUrl = uploaded.url;
        imageId = uploaded.id;
      }

      // console.log(imageUrl,imageId);
      

      const updated = await client.query(
        `
        UPDATE sales_data
        SET
          image${num} = $1,
          image${num}_id = $2,
          text${num} = $3
        WHERE id = $4
        RETURNING *
        `,
        [
          imageUrl,
          imageId,
          text,
          current.id
        ]
      );

      await client.query('COMMIT');

      res.json({
        success: true,
        data: updated.rows[0]
      });

    } catch (err) {
      await client.query('ROLLBACK');

      console.error(err);

      res.status(500).json({
        success: false,
        message: err.message
      });

    } finally {
      client.release();
    }
  }
);
















app.get('/fillerdata', async (req,res)=>{
  // const data = await getProducts(pool);

  let categories = await getCategories(pool);
  let colors = await getColors(pool);
  let genders = await getGenders(pool);
  let materials = await getMaterials(pool);
  let sizes = await getSizes(pool);

  let data = {
    categories:categories,
    colors:colors,
    genders:genders,
    materials:materials,
    sizes,sizes
  }

  res.json(data)
});
/*
[
  "Blue Oversized T-Shirt", // name
  2,                        // categorie_id
  1,                        // material_id
  3,                        // gender_id
  20.00,                    // price
  10,                       // discount
  "Premium cotton oversized fit",
  true
]
[
  productId,
  3, // blue

  "https://cdn.site.com/blue-shirt-1.jpg",
  "cloud_1",

  "https://cdn.site.com/blue-shirt-2.jpg",
  "cloud_2",

  "https://cdn.site.com/blue-shirt-3.jpg",
  "cloud_3"
]
[
  variantId,

  2, 15, // S stock
  3, 25, // M stock
  4, 10  // L stock
]
*/

// getCategories(pool);
// getColors(pool);
// getGenders(pool);
// getMaterials(pool);
// getSizes(pool);







// SELECT *
// FROM products
// WHERE name ILIKE '%shirt%';
//for name quarying
















































// pool.connect((err, client, release) => {
//   if (err) {
//     return console.error("Connection error", err.stack);
//   }
//   console.log("Connected manually!");
//   release();
// });


// const createUserTable = async () =>{
//   const queryText = `
//     CREATE TABLE IF NOT EXISTS products (
//     id SERIAL PRIMARY KEY,
//     name VARCHAR(100) NOT NULL,
//     email VARCHAR(100) NOT NULL,
//     created_at TIMESTAMP DEFAULT NOW()
//     )
//   `;
//   try {
//     pool.query(queryText);
//     console.log("table users created if no exist");
//   } catch (error) {
//     console.log("error created users table ",error)
//   }
// }






const data = [
  { id: 1, name: "John", age: 25 },
  { id: 2, name: "Jane", age: 30 },
  { id: 3, name: "Mike", age: 28 }
];

// async function updateExcel() {
//   const workbook = new exceljs.Workbook();
//   await workbook.xlsx.readFile('./files/client.xlsx');

//   const worksheet = workbook.getWorksheet(1);

//   data.forEach((item, index) => {
//     const row = worksheet.getRow(index + 2); // skip header row

//     row.getCell(1).value = item.id;
//     row.getCell(4).value = item.name;
//     row.getCell(8).value = item.age;

//     row.commit(); // important for streaming mode
//   });
  

//   await workbook.xlsx.writeFile('./files/client.xlsx');
// }

// updateExcel();

//route to download excel file

// app.post('/download-excel',async(req,res)=>{
//   const name = req.body.name;
//   const filePath = __dirname+`/uploads/${name}`;
//   res.setHeader('Content-Disposition', `${name}`);
//   res.setHeader('Content-Type', 'application/xlsx');
//   if(!filePath){
//     res.json({msg:'no file'})
//   }else{
//     res.sendFile(filePath);
//   }
// })

















async function deleteOldOrders() {
  try {
    const result = await pool.query(`
      DELETE FROM orders
      WHERE date_created < NOW() - INTERVAL '2 months'
    `);

    console.log(`Deleted ${result.rowCount} old orders`);
  } catch (err) {
    console.error(err);
  }
}

// Run once when server starts
deleteOldOrders();

// Run every 24 hours
setInterval(deleteOldOrders, 24 * 60 * 60 * 1000);



















app.get('/user', async (req, res) => {
  try {
    // session cookie
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    const query = `
      SELECT username
      FROM users
      WHERE id = $1
      LIMIT 1
    `;

    const result = await pool.query(query, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      username: result.rows[0].username
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false
    });
  }
});



app.get('/logout',async (req,res)=>{
  req.session.reset();
  // console.log(req.session);
  

  res.json({ success: true});
})

app.post('/register',async (req,res)=>{
  const { username, password } = req.body;
  try {
    let data = await createUser(username, password);
    req.session.userId = data;
    res.json({ success: true});
  } catch (error) {
    res.json({ error: "Invalid credentials"});
  }
})


app.post('/auth',async (req,res)=>{
  const { username, password } = req.body;
  const result = await pool.query(
    `SELECT * FROM users WHERE username = $1`,
    [username]
  );
  const user = result.rows[0];

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  req.session.userId = user.id;
  res.json({ success: true, userId: user.id });
})

// createUser('admin','1234');
async function createUser(username, password) {
  try {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    let id = await pool.query(
      `INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id`,
      [username, hashedPassword]
    );
    return id.rows[0].id
  } catch (error) {
    console.error(error);
    return false
  }
}



const homeRoot = {root:"./public/home"};
const assets = "/assets"
const root = "/public";

app.get('/css',(req,res)=>{
  res.sendFile("style.css", {root:"./public/css"});
})

app.get('/', async(req, res) => {
  res.sendFile("index.html", homeRoot);
})

const allowedPages = ["wishlist","home","shop","product","cart","checkout","login","homeedit","testingroute","register","dashboard","orders","user-order"];
const protectedPages = ["register","dashboard","orders"];
//update for each page ======================================================================================================================

app.get('/js/:page',(req,res,next)=>{
  // req.session.user = { id: 1 }
  const { page } = req.params;
  const pageText = page.toLocaleLowerCase();

  if (!allowedPages.includes(pageText)) {
    next();
    return;
  }
  const filePath = path.join(__dirname, root, pageText, "script.js");
  res.sendFile(filePath);
})


app.get("/product/:product_id/:variant_id", (req, res, next) => {
  const { product_id, variant_id } = req.params;
  // console.log(product_id, variant_id );
  

  if (isNaN(product_id) || isNaN(variant_id)) {
    return next();
  }

  res.sendFile(path.join(__dirname, root, "product", "index.html"));
});


app.get("/:page", (req, res, next) => {
  const { page } = req.params;
  const pageText = page.toLocaleLowerCase();

  const isLoggedIn = req.session.userId != null;

  if (!isLoggedIn && protectedPages.includes(pageText)) {
    return res.redirect("/login");
  }

  if (!allowedPages.includes(pageText)) {
    next();
    return;
  }

  const filePath = path.join(__dirname, root, pageText, "index.html");
  res.sendFile(filePath);
});

app.use("/fonts", express.static("assets/fonts"));
app.use("/svg", express.static("assets/svg"));
app.use("/image", express.static("assets/images"));

app.use((req, res, next) => {
  res.sendFile("index.html", {root:"./public/404"})
});

const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>{console.log(`server started at port ${PORT}`)});