// export async function resetDB(pool) {
//   const query = `
//     DROP TABLE IF EXISTS 
//     order_inventory,
//     orders,
//     stocks,
//     inventory,
//     slider_data,
//     catalog_data,
//     sales_sales,
//     products,
//     users,
//     categories,
//     genders,
//     colors,
//     sizes,
//     materials,
//     sales_data
//     CASCADE;`
//   ;

//   try {
//     await pool.query(query);
//     console.log('All tables dropped');
//   } catch (error) {
//     console.error('Error:', error);
//   } 
  // finally {
  //   await pool.end(); // only when closing the server
  // }
// }
export async function resetDB(pool) {
  const query = `
    DROP TABLE IF EXISTS 
    colors,
    CASCADE;`
  ;

  try {
    await pool.query(query);
    console.log('All tables dropped');
  } catch (error) {
    console.error('Error:', error);
  } 
  // finally {
  //   await pool.end(); // only when closing the server
  // }
}

export async function createTables(pool) {
  const createTablesSQL = `
    CREATE EXTENSION IF NOT EXISTS pg_trgm;

    CREATE TABLE IF NOT EXISTS categories (
      id BIGSERIAL PRIMARY KEY,
      categorie VARCHAR(100) UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS genders (
      id BIGSERIAL PRIMARY KEY,
      gender VARCHAR(50) UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS colors (
      id BIGSERIAL PRIMARY KEY,
      color VARCHAR(50) UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sizes (
      id BIGSERIAL PRIMARY KEY,
      size VARCHAR(30) UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS materials (
      id BIGSERIAL PRIMARY KEY,
      material VARCHAR(100) UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      password TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      categorie_id BIGINT REFERENCES categories(id),
      material_id BIGINT REFERENCES materials(id),
      gender_id BIGINT REFERENCES genders(id),

      price NUMERIC(12,2) NOT NULL,
      discount NUMERIC(5,2) DEFAULT 0,

      description TEXT,
      inshop BOOLEAN DEFAULT true,

      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inventory (
      id BIGSERIAL PRIMARY KEY,

      product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
      color_id BIGINT REFERENCES colors(id),

      img1 TEXT,
      img1_id TEXT,

      img2 TEXT,
      img2_id TEXT,

      img3 TEXT,
      img3_id TEXT,

      UNIQUE(product_id, color_id)
    );

    CREATE TABLE IF NOT EXISTS stocks (
      id BIGSERIAL PRIMARY KEY,

      variant_id BIGINT REFERENCES inventory(id) ON DELETE CASCADE,
      size_id BIGINT REFERENCES sizes(id),

      stock INTEGER DEFAULT 0,

      UNIQUE(variant_id, size_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id BIGSERIAL PRIMARY KEY,

      user_name VARCHAR(150),
      user_address TEXT,
      user_phone VARCHAR(50),
      user_email VARCHAR(150),

      date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

      created_from VARCHAR(50),

      status INTEGER DEFAULT 0,
      done BOOLEAN DEFAULT false
    );

    CREATE TABLE IF NOT EXISTS order_inventory (
      id BIGSERIAL PRIMARY KEY,

      order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE,
      product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
      variant_id BIGINT REFERENCES inventory(id) ON DELETE CASCADE,
      size_id BIGINT REFERENCES sizes(id),

      quantity INTEGER NOT NULL,

      price NUMERIC(12,2),
      discount NUMERIC(5,2) DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS slider_data (
      id BIGSERIAL PRIMARY KEY,
      product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
      variant_id BIGINT REFERENCES inventory(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS catalog_data (
      id BIGSERIAL PRIMARY KEY,
      product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
      variant_id BIGINT REFERENCES inventory(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sales_data  (
      id BIGSERIAL PRIMARY KEY,

      image1 TEXT,
      image1_id TEXT,
      text1 TEXT,

      image2 TEXT,
      image2_id TEXT,
      text2 TEXT,

      image3 TEXT,
      image3_id TEXT,
      text3 TEXT,

      image4 TEXT,
      image4_id TEXT,
      text4 TEXT
    );`
    ;

  try {
    await pool.query(createTablesSQL);
    console.log('All tables created');
  } catch (error) {
    console.error("Error creating tables:", error.message);
  }
}

export async function createIndexes(pool) {
  const createIndexesSQL = `
  /* PRODUCTS */
  CREATE INDEX IF NOT EXISTS idx_products_category
  ON products(categorie_id);

  CREATE INDEX IF NOT EXISTS idx_products_gender
  ON products(gender_id);

  CREATE INDEX IF NOT EXISTS idx_products_material
  ON products(material_id);

  CREATE INDEX IF NOT EXISTS idx_products_inshop
  ON products(inshop);

  CREATE INDEX IF NOT EXISTS idx_products_created_at
  ON products(created_at DESC);

  CREATE INDEX IF NOT EXISTS idx_products_price
  ON products(price);

  CREATE INDEX IF NOT EXISTS idx_products_discount
  ON products(discount);

  CREATE INDEX IF NOT EXISTS idx_products_filters
  ON products(categorie_id, gender_id, inshop);

  CREATE INDEX IF NOT EXISTS idx_products_category_gender
  ON products(categorie_id, gender_id);

  CREATE INDEX IF NOT EXISTS idx_products_name_search
  ON products USING gin(name gin_trgm_ops);


  /* INVENTORY */
  CREATE INDEX IF NOT EXISTS idx_inventory_product
  ON inventory(product_id);

  CREATE INDEX IF NOT EXISTS idx_inventory_color
  ON inventory(color_id);


  /* STOCKS */
  CREATE INDEX IF NOT EXISTS idx_stocks_variant
  ON stocks(variant_id);

  CREATE INDEX IF NOT EXISTS idx_stocks_size
  ON stocks(size_id);

  CREATE INDEX IF NOT EXISTS idx_stocks_stock
  ON stocks(stock);


  /* ORDERS */
  CREATE INDEX IF NOT EXISTS idx_orders_created
  ON orders(date_created DESC);

  CREATE INDEX IF NOT EXISTS idx_orders_status
  ON orders(status);

  CREATE INDEX IF NOT EXISTS idx_orders_done
  ON orders(done);

  CREATE INDEX IF NOT EXISTS idx_orders_phone
  ON orders(user_phone);

  CREATE INDEX IF NOT EXISTS idx_orders_email
  ON orders(user_email);


  /* ORDER INVENTORY */
  CREATE INDEX IF NOT EXISTS idx_order_inventory_order
  ON order_inventory(order_id);

  CREATE INDEX IF NOT EXISTS idx_order_inventory_product
  ON order_inventory(product_id);

  CREATE INDEX IF NOT EXISTS idx_order_inventory_variant
  ON order_inventory(variant_id);

  CREATE INDEX IF NOT EXISTS idx_order_inventory_size
  ON order_inventory(size_id);

  CREATE INDEX IF NOT EXISTS idx_order_inventory_combo
  ON order_inventory(order_id, product_id);


  /* HOMEPAGE */
  CREATE INDEX IF NOT EXISTS idx_slider_product
  ON slider_data(product_id);

  CREATE INDEX IF NOT EXISTS idx_slider_variant
  ON slider_data(variant_id);

  CREATE INDEX IF NOT EXISTS idx_catalog_product
  ON catalog_data(product_id);

  CREATE INDEX IF NOT EXISTS idx_catalog_variant
  ON catalog_data(variant_id);


  /* USERS */
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username
  ON users(username);`
  ;

  try {
    await pool.query(createIndexesSQL);
    console.log('All indexes created');
  } catch (error) {
    console.error("Error creating indexes:", error.message);
  }
}

export async function getTableData(pool) {
  const query = 
  `SELECT table_schema, table_name 
  FROM information_schema.tables;
  `
  ;

  try {
    const tables =  await pool.query(query);
    // console.log(tables);
  } catch (error) {
    console.error("Error checking tables", error.message);
  }
}

export async function updateDateFunction(pool) {
  const query = 
  `CREATE OR REPLACE FUNCTION update_updated_at_column()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  DROP TRIGGER IF EXISTS trg_products_updated_at ON products;

  CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
  `
  ;

  try {
    await pool.query(query);
    console.log('function for updating date created');
  } catch (error) {
    console.error("function did not create", error.message);
  }
}

export async function seedCategories(pool) {
  const query = `
    INSERT INTO categories (categorie)
    VALUES
    ('Atlete'),
    ('Kepuce'),
    ('Cizme'),
    ('Sandale'),
    ('Kambale'),
    ('Shapka')
    ON CONFLICT (categorie) DO NOTHING;
  `;

  try {
    await pool.query(query);
    console.log('populated categories');
  } catch (error) {
    console.error("categories failed", error.message);
  }
}

export async function seedGender(pool) {
  const query = `
    INSERT INTO genders (gender)
    VALUES
    ('Meshkuj'),
    ('Femra'),
    ('Femije')
    ON CONFLICT (gender) DO NOTHING;
  `;

  try {
    await pool.query(query);
    console.log('populated genders');
  } catch (error) {
    console.error("genders failed", error.message);
  }
}

export async function seedMaterials(pool) {
  const query = `
    INSERT INTO materials (material)
    VALUES
    ('Lekure'),
    ('Sintetike'),
    ('Rrjete'),
    ('Gome'),
    ('Textil'),
    ('Lesh'),
    ('Kadife'),
    ('Shkume'),
    ('Pelhure')
    ON CONFLICT (material) DO NOTHING;
  `;

  try {
    await pool.query(query);
    console.log('populated materials');
  } catch (error) {
    console.error("materials failed", error.message);
  }
}

export async function seedColors(pool) {
  const query = `
    INSERT INTO colors (color)
    VALUES
    ('Black'),
    ('White'),
    ('Grey'),
    ('Brown'),
    ('Blue'),
    ('Yellow'),
    ('Red'),
    ('Orange'),
    ('Green'),
    ('Rose'),
    ('Purple')
    ON CONFLICT (color) DO NOTHING;
  `;

  try {
    await pool.query(query);
    console.log('populated colors');
  } catch (error) {
    console.error("colors failed", error.message);
  }
}

export async function seedSizes(pool) {
  const query = `
    INSERT INTO sizes (size)
    VALUES
    ('25'),
    ('26'),
    ('27'),
    ('28'),
    ('29'),
    ('30'),
    ('31'),
    ('32'),
    ('33'),
    ('34'),
    ('35'),
    ('36'),
    ('37'),
    ('38'),
    ('39'),
    ('40'),
    ('41'),
    ('42'),
    ('43'),
    ('44'),
    ('45')
    ON CONFLICT (size) DO NOTHING;
  `;

  try {
    await pool.query(query);
    console.log('populated sizes');
  } catch (error) {
    console.error("sizes failed", error.message);
  }
}








export async function populateProducts(pool,data){
  const client = await pool.connect();;
  try {
    await client.query("BEGIN");

    const product = await client.query(
      `
      INSERT INTO products
      (
        name,
        categorie_id,
        material_id,
        gender_id,
        price,
        discount,
        description,
        inshop
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id
      `,
      [
        data[0],                        // name
        data[1],                        // categorie_id
        data[2],                        // material_id
        data[3],                        // gender_id
        data[4],                        // price
        data[5],                       // discount
        data[6],
        data[7]
      ]
    );

    await client.query("COMMIT");

    const product_id = product.rows[0].id;
    console.log("Products updated ",product_id);

  }catch (error) {
    await client.query("ROLLBACK");
    console.error("Products did not update", error.message);
  } finally {
    client.release();
  }
}

export async function populateInventory(pool,data){
  const client = await pool.connect();;
  try {
    await client.query("BEGIN");

    const inventory = await client.query(
      `
      INSERT INTO inventory
      (
        product_id,
        color_id,
        img1,
        img1_id,
        img2,
        img2_id,
        img3,
        img3_id
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id
      `,
      [
        data[0],
        data[1], // blue

        data[2],
        data[3],

        data[4],
        data[5],

        data[6],
        data[7]
      ]
    );

    await client.query("COMMIT");

    const inventory_id = inventory.rows[0].id;
    console.log("Inventory updated ",inventory_id);

  }catch (error) {
    await client.query("ROLLBACK");
    console.error("Inventory did not update", error.message);
  } finally {
    client.release();
  }
}

export async function populateStocks(pool,data){
  const client = await pool.connect();;
  try {
    await client.query("BEGIN");

    const inventory = await client.query(
      `
      INSERT INTO stocks
      (variant_id, size_id, stock)
      VALUES
      ($1,$2,$3),
      ($1,$4,$5),
      ($1,$6,$7) 
      `,
      [
        data[0],

        data[1], data[2], // S stock
        data[3], data[4], // M stock
        data[5], data[6]  // L stock
      ]
    );


    await client.query("COMMIT");
    console.log("Stocks updated");


  }catch (error) {
    await client.query("ROLLBACK");
    console.error("Sizes did not update", error.message);
  } finally {
    client.release();
  }
}