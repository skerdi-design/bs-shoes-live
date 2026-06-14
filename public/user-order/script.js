const input = document.querySelector('.js-input-field')



function getOrderId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('order');
}

async function fetchData(num) {
  try {
    const response = await fetch(`/user-orders/${num}`);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    
    buildOrderDetails(data);
    return data;

  } catch (error) {
    console.error('Failed to fetch order:', error);
    return null;
  }
}


input.addEventListener('keydown',(e)=>{
  if (event.key === 'Enter') {
    console.log('Enter key was pressed!');
    console.log(e.target.value);

    const result = e.target.value.replace("ORD100", "");
    console.log(result); // "1"
    
    fetchData(result);
  }
})



window.addEventListener('load', async () => {
  let url = getOrderId();

  if(url){
    console.log(url);
    fetchData(url);
  }

});



const name = document.querySelector('.js-name');
const email = document.querySelector('.js-email');
const address = document.querySelector('.js-address');
const phone = document.querySelector('.js-phone');

function populateCredentials(data) {
  // console.log(data);
  
  name.innerHTML = data.username;
  email.innerHTML = data.email;
  address.innerHTML = data.address;
  phone.innerHTML = data.phone;
  input.value = `ORD100${data.id}`;
}

function buildOrderDetails (data) {
  const parent = document.querySelector('.js-orders-body');

  parent.innerHTML = '';



  populateCredentials(data);

  
  data.orders.forEach(order => {

    const price = Number(order.price);
    const discount = Number(order.discount);
    const quantity = Number(order.quantity);

    const discountedPrice =
      price - (price * discount / 100);

    const totalPrice =
      discountedPrice * quantity;

    const row = document.createElement('div');

    row.className = 'orders-table__row';

    const optimizedImg = order.img1.replace(
      "/upload/",
      "/upload/f_auto,q_auto,w_100/"
    );

    row.innerHTML = `
      <div>
        <img
          class="orders-table__image"
          src="${optimizedImg}"
          alt="${order.product_name}"
        >
      </div>

      <div>${order.product_name}</div>

      <div>${order.color}</div>

      <div>${order.size}</div>

      <div>${quantity}</div>

      <div class="orders-table__price">
        ${totalPrice.toFixed(2)} Lek
      </div>
    `;

    parent.appendChild(row);
  });
}


// window.addEventListener('pageshow', (event) => {
//   if (event.persisted) {
//     window.location.reload();
//   }
// });