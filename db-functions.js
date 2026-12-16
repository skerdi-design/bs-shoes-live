import { log } from "console";

export async function getCategories(pool) {
  const query = `SELECT * FROM categories`;

  try {
    const data =  await pool.query(query);
    return data.rows;
  } catch (error) {
    console.error("Didn't get categories", error.message);
  }
}

export async function getGenders(pool) {
  const query = `SELECT * FROM genders`;

  try {
    const data =  await pool.query(query);
    return data.rows;
  } catch (error) {
    console.error("Didn't get genders", error.message);
  }
}

export async function getColors(pool) {
  const query = `SELECT * FROM colors`;

  try {
    const data =  await pool.query(query);
    return data.rows;
  } catch (error) {
    console.error("Didn't get colors", error.message);
  }
}

export async function getSizes(pool) {
  const query = `SELECT * FROM sizes`;

  try {
    const data =  await pool.query(query);
    return data.rows;
  } catch (error) {
    console.error("Didn't get sizes", error.message);
  }
}

export async function getMaterials(pool) {
  const query = `SELECT * FROM materials`;

  try {
    const data =  await pool.query(query);
    return data.rows;
  } catch (error) {
    console.error("Didn't get materials", error.message);
  }
}


export async function getProducts(pool,data) {
  try {
    const {
      name,
      material,
      categorie,
      gender,
      inshop,
      price,
      discount,
      stock,
      variation,
      date
    } = data;

    let values = [];
    let where = [];
    let i = 1;
    

    if (name) {
      where.push(`p.name ILIKE $${i++}`);
      values.push(`%${name}%`);
    }

    if (material) {
      where.push(`p.material_id = $${i++}`);
      values.push(material);
    }

    if (categorie) {
      where.push(`p.categorie_id = $${i++}`);
      values.push(categorie);
    }

    if (gender) {
      where.push(`p.gender_id = $${i++}`);
      values.push(gender);
    }

    if (inshop) {
      where.push(`p.inshop = $${i++}`);
      values.push(inshop);
    }

    if (price) {
      where.push(`p.price = $${i++}`);
      values.push(price);
    }


    if (discount) {
      where.push(`p.discount >= $${i++}`);
      values.push(discount);
    }


    if (date) {
      const dayStart = new Date(date);
      dayStart.setUTCHours(0, 0, 0, 0);

      const dayEnd = new Date(date);
      dayEnd.setUTCHours(23, 59, 59, 999);

      where.push(`p.created_at BETWEEN $${i++} AND $${i++}`);
      values.push(dayStart, dayEnd);
    }


    let having = [];

    if (stock) {
      having.push(`COALESCE(SUM(st.stock),0) = $${i++}`);
      values.push(stock);
    }

    if (variation) {
      having.push(`COUNT(DISTINCT inv.id) = $${i++}`);
      values.push(variation);
    }


    const sql = `
      SELECT
        p.id,
        p.name,
        p.categorie_id,
        p.material_id,
        p.gender_id,
        p.price,
        p.discount,
        p.description,
        p.inshop,
        p.created_at,
        p.updated_at,

        COALESCE(SUM(st.stock),0) AS total_stock,
        COUNT(DISTINCT inv.id) AS total_variants

      FROM products p

      LEFT JOIN inventory inv
        ON inv.product_id = p.id

      LEFT JOIN stocks st
        ON st.variant_id = inv.id

      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}

      GROUP BY p.id

      ${having.length ? `HAVING ${having.join(" AND ")}` : ""}

      ORDER BY p.id DESC
    `;

    const result = await pool.query(sql, values);

    return result.rows;


  } catch (err) {
    console.error(err);

  }
}














export async function getValue(pool,type) {
  try {
    const sql = `
      WITH product_stats AS (
        SELECT
          p.id,
          p.name,
          p.price,
          p.discount,
          p.created_at,
          p.updated_at,

          COUNT(DISTINCT i.id) AS variations,

          COALESCE(SUM(st.stock), 0) AS total_stock

        FROM products p

        LEFT JOIN inventory i
          ON i.product_id = p.id

        LEFT JOIN stocks st
          ON st.variant_id = i.id

        GROUP BY
          p.id,
          p.name,
          p.price,
          p.discount,
          p.created_at,
          p.updated_at
      )

      SELECT json_build_object(

        'names',
        (
          SELECT json_agg(name ORDER BY name)
          FROM (
            SELECT DISTINCT name
            FROM product_stats
          ) x
        ),

        'stocks',
        (
          SELECT json_agg(total_stock ORDER BY total_stock)
          FROM (
            SELECT DISTINCT total_stock
            FROM product_stats
          ) x
        ),

        'prices',
        (
          SELECT json_agg(price ORDER BY price)
          FROM (
            SELECT DISTINCT price
            FROM product_stats
          ) x
        ),

        'discounts',
        (
          SELECT json_agg(discount ORDER BY discount)
          FROM (
            SELECT DISTINCT discount
            FROM product_stats
          ) x
        ),

        'variations',
        (
          SELECT json_agg(variations ORDER BY variations)
          FROM (
            SELECT DISTINCT variations
            FROM product_stats
          ) x
        ),

        'date_created',
        (
          SELECT json_agg(created_at ORDER BY created_at)
          FROM (
            SELECT DISTINCT created_at
            FROM product_stats
          ) x
        ),

        'date_modified',
        (
          SELECT json_agg(updated_at ORDER BY updated_at)
          FROM (
            SELECT DISTINCT updated_at
            FROM product_stats
          ) x
        )

      ) AS filters;
    `;

    const result = await pool.query(sql);

    return result.rows[0].filters;

  } catch (err) {
    console.error(err);
  }
}

export async function getOrderValues(pool,done) {
  try {

    const sql = `
      WITH order_stats AS (
        SELECT
          o.id,

          o.user_name,
          o.created_from,
          o.status,
          o.date_created,

          oi.quantity,

          p.name AS product_name,

          i.color_id,
          c.color,

          oi.size_id,
          s.size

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

        WHERE o.done = $1
      )

      SELECT json_build_object(

        'ids',
        (
          SELECT json_agg(id ORDER BY id DESC)
          FROM (
            SELECT DISTINCT id
            FROM order_stats
            WHERE id IS NOT NULL
          ) x
        ),

        'names',
        (
          SELECT json_agg(user_name ORDER BY user_name)
          FROM (
            SELECT DISTINCT user_name
            FROM order_stats
            WHERE user_name IS NOT NULL
          ) x
        ),

        'created_from',
        (
          SELECT json_agg(created_from ORDER BY created_from)
          FROM (
            SELECT DISTINCT created_from
            FROM order_stats
            WHERE created_from IS NOT NULL
          ) x
        ),

        'statuses',
        (
          SELECT json_agg(status ORDER BY status DESC)
          FROM (
            SELECT DISTINCT status
            FROM order_stats
            WHERE status IS NOT NULL
          ) x
        ),

        'product_names',
        (
          SELECT json_agg(product_name ORDER BY product_name)
          FROM (
            SELECT DISTINCT product_name
            FROM order_stats
            WHERE product_name IS NOT NULL
          ) x
        ),

        'colors',
        (
          SELECT json_agg(
            json_build_object(
              'id', color_id,
              'color', color
            )
            ORDER BY color
          )
          FROM (
            SELECT DISTINCT color_id, color
            FROM order_stats
            WHERE color_id IS NOT NULL
          ) x
        ),

        'sizes',
        (
          SELECT json_agg(
            json_build_object(
              'id', size_id,
              'size', size
            )
            ORDER BY size
          )
          FROM (
            SELECT DISTINCT size_id, size
            FROM order_stats
            WHERE size_id IS NOT NULL
          ) x
        ),

        'amounts',
        (
          SELECT json_agg(quantity ORDER BY quantity)
          FROM (
            SELECT DISTINCT quantity
            FROM order_stats
            WHERE quantity IS NOT NULL
          ) x
        ),

        'dates',
        (
          SELECT json_agg(date_created ORDER BY date_created DESC)
          FROM (
            SELECT DISTINCT date_created
            FROM order_stats
            WHERE date_created IS NOT NULL
          ) x
        )

      ) AS filters;
    `;

    const result = await pool.query(sql,[done]);

    return result.rows[0].filters;

  } catch (err) {
    console.error(err);
  }
}













export async function addProduct(pool, data) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

  
    let result = await client.query(
      `
      INSERT INTO products (
        name,
        categorie_id,
        material_id,
        gender_id,
        price,
        discount,
        inshop,
        description
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id
      `,
      [
        data.name,
        data.categorie,
        data.material,
        data.gender,
        data.price,
        data.discount,
        data.inshop,
        data.description
      ]
    );

    const product_id = result.rows[0].id;

    for (const variation of data.variations) {

      result = await client.query(
        `
        INSERT INTO inventory (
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
          product_id,
          variation.color,

          variation.images?.[0]?.img_URL || '',
          variation.images?.[0]?.img_id || '',

          variation.images?.[1]?.img_URL || '',
          variation.images?.[1]?.img_id || '',

          variation.images?.[2]?.img_URL || '',
          variation.images?.[2]?.img_id || ''
        ]
      );

      const variant_id = result.rows[0].id;

      for (const sizeItem of variation.sizes) {

        await client.query(
          `
          INSERT INTO stocks (
            variant_id,
            size_id,
            stock
          )
          VALUES ($1,$2,$3)
          `,
          [
            variant_id,
            sizeItem.size,
            sizeItem.stock
          ]
        );
      }
    }

    await client.query('COMMIT');

    return {
      success: true,
      message: 'Product created successfully',
      product_id
    };

    
  }catch(err){
    await client.query('ROLLBACK');
    console.error(err);
    
  }finally{
    client.release();
  }
} 


























export async function getInventory(pool) {
  const query = `SELECT * FROM inventory`;

  try {
    const data =  await pool.query(query);
  } catch (error) {
    console.error("Didn't get inventory", error.message);
  }
}

export async function getStocks(pool) {
  const query = `SELECT * FROM stocks`;

  try {
    const data =  await pool.query(query);
  } catch (error) {
    console.error("Didn't get stocks", error.message);
  }
}

export async function deleteProduct(pool,id) {
   const query = `DELETE
    FROM products
    WHERE id=$1`
    ;

  try {
    const data =  await pool.query(query,[id]);
  } catch (error) {
    console.error("Didn't remove data", error.message);
  }
}





