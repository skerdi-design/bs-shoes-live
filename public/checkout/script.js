const navbar = document.querySelector('.navBar');
const navbarDesktop = navbar.querySelector('.navBar--desktop');


function isNearTop(element, offset = 0) {
  const rect = element.getBoundingClientRect();
  return rect.top <= offset;
}

window.addEventListener('scroll', () => {
  if (isNearTop(navbar)) {
    navbarDesktop.classList.add('scrolling');
  }else{
    navbarDesktop.classList.remove('scrolling');
  }
});


const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // console.log('Element is visible!' , entry);
      removeClass(entry.target,'loading');
    }else{
      // console.log('Element is not visible!' , entry);
    }
  });
});

function removeClass(parent,className){
  let ele = parent.querySelectorAll(`.${className}`);

  if(ele.length == 0) return;
  ele.forEach(element => {
    element.classList.remove(className);
  });

}

observer.observe(navbar);

let menuOverlay = document.querySelector('.js-menu-overlay');
let menuOverlayButt = document.querySelector(".js-menu-overlay-butt");
let removeButt = document.querySelector(".js-remove-menu");
const overlay = document.querySelector('.overlay');

menuOverlayButt.addEventListener('click',(e)=>{
  menuOverlay.classList.add('open');
  overlay.classList.add('open');
});
removeButt.addEventListener('click',(e)=>{
  menuOverlay.classList.remove('open');
  overlay.classList.remove('open');
});
overlay.addEventListener('click',(e)=>{
  menuOverlay.classList.remove('open');
  overlay.classList.remove('open');
});



// const cartButt = document.querySelector("#navbar-cart-butt");
// const removeMenuButt = document.querySelector('#remove-menu-butt');
// const cartButtMobile = document.querySelector("#navbar-cart-butt-mobile");
// const removeButt = document.querySelector("#remove-overlay-butt");
// const overlayOption = document.querySelector("#overlay-option");
// const overlay = document.querySelector('.overlay');

// removeButt.addEventListener('click',()=>{
//   overlayOption.classList.toggle('open');
//   overlay.classList.toggle('open')
// })
// cartButt.addEventListener('click',()=>{
//   overlayOption.classList.toggle('open');
//   overlay.classList.toggle('open')
// })
// cartButtMobile.addEventListener('click',()=>{
//   overlayOption.classList.toggle('open');
//   overlay.classList.toggle('open')
// })
// overlay.addEventListener('click',()=>{
//   overlayOption.classList.toggle('open');
//   overlay.classList.toggle('open')
// })
















class Wishlist {
  constructor () {
    this.localData = [];

    this.wishlistNumber = document.querySelector('.js-wishlist-number');
    this.wishlistNumberMobile = document.querySelector('.js-wishlist-number-mobile');

  }

  getData () {
    this.localData = JSON.parse(localStorage.getItem('wishlist')) || [];
    this.updateNumber();
  }

  updateNumber () {
    let totalItems = this.localData.length;
    this.wishlistNumber.innerHTML = totalItems;
    this.wishlistNumberMobile.innerHTML = totalItems;
  }

  addWishlist (product) {
    let index = this.localData.findIndex(item => item.uid == product.uid);

    if(index >= 0){
      let array = this.localData.filter(item => item.uid != product.uid);
      this.localData = array;
      console.log(this.localData);
      localStorage.setItem('wishlist',JSON.stringify(this.localData));
      this.updateNumber();
      return false;
    }else{
      this.localData.push(product);
      console.log(this.localData);
      localStorage.setItem('wishlist',JSON.stringify(this.localData));
      this.updateNumber()
      return true;
    }
  }

  checkWishlist(uid){
    let index = this.localData.findIndex(item => item.uid == uid);
    if(index >= 0){
      return true;
    }
    return false;
  }
}

const wishlist = new Wishlist();



class Checkout {
  
  constructor () {
    this.data = [];
    this.localData = [];
    this.fullData = [];

    this.user;


    this.checkoutParent = document.querySelector('.js-checkout-parent');


    this.submitButt = document.querySelector('.js-submit-butt');

    this.nameInput = document.querySelector('.js-name-input');
    this.surnameInput = document.querySelector('.js-surname-input');
    this.emailInput = document.querySelector('.js-email-input');
    this.addressInput = document.querySelector('.js-address-input');
    this.phoneInput = document.querySelector('.js-phone-input');

    this.cartNumber = document.querySelector('.js-cart-number');
    this.cartNumberMobile = document.querySelector('.js-cart-number-mobile');

    this.totalAmount = document.querySelector('.js-total-amount');
    this.subtotalAmount = document.querySelector('.js-subtotal-amount');
    this.subtotalQuantity = document.querySelector('.js-submit-quantity');
  }

  async getAuthUser () {
    const res = await fetch('/user');
    const data = await res.json();
    if(data.success){
      console.log(data.username);
      document.querySelector('.js-coyright-text').innerHTML = data.username;
      this.nameInput.value = data.username;
      this.nameInput.style.pointerEvents = 'none';
      this.nameInput.style.opacity = '0.7';

      this.surnameInput.value = '/';
      this.surnameInput.style.pointerEvents = 'none';
      this.surnameInput.style.opacity = '0.7';

      this.user = data.username;

    }else{
      console.log(data.message);
    }
  }

  validateCredentials(){
    const inputs = [
      this.nameInput,
      this.surnameInput,
      this.emailInput,
      this.addressInput,
      this.phoneInput
    ];

    let isValid = true;

    inputs.forEach(input => {

      // remove spaces
      const value = input.value.trim();

      // check empty
      if (!value) {
        input.parentElement.classList.add('wrong');
        isValid = false;
      }

      // remove wrong class while editing
      input.addEventListener('input', () => {
        input.parentElement.classList.remove('wrong');
      });

    });

    return isValid;
  }

  eventLisntener(){
    this.submitButt.addEventListener('click',(e)=>{
      

      let valid =  this.validateCredentials();

      if(!valid) return

      const items = this.fullData.map(product=>({
        product_id: product.product_id,
        variant_id: product.variant_id,
        size_id: product.size_id,
        quantity: product.amount,
        price: product.price,
        discount: product.discount
      }))
        
      const data = {
        order: {
          user_name: this.nameInput.value + ' ' + this.surnameInput.value,
          user_address: this.addressInput.value,
          user_phone: this.phoneInput.value,
          user_email: this.emailInput.value,
          created_from:this.user?'Bs_Shoes':'User'
        },

        items: items
      };

      async function createOrder() {
        const response = await fetch('/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify(data)
        });

        const result = await response.json();
        console.log(result);
        if(result.message == 'Order created'){
          localStorage.removeItem('cart');

          window.location.href = `/user-order?order=${result.order.id}`;
        }
      }
      
      createOrder();
    })
  }

  async getData(){
    this.localData = JSON.parse(localStorage.getItem('cart')) || [];
    
    const items = this.localData.map(item=>({
      variant_id:item.variant_id,
      size_id:item.size_id
    }))

    try {
      const response = await fetch('/cart/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(items)
      });

      const data = await response.json();
      this.data = data || [];


    } catch (error) {
      console.error(error);
    }
  }

  mergeData(){
    console.log(this.localData,this.data);
    
    this.fullData = this.data.map(product => {

      const uid = `${product.product_id}${product.variant_id}${product.size_id}`;

      const match = this.localData.find(item => item.uid === uid);

      return {
        ...product,
        amount: match ? match.amount : 0,
        uid:uid
      };
    });

    console.log(this.fullData);
  }

  updateCart(){

    this.updateNumber ();

    this.fullData.forEach(item=>{
      let child = document.createElement('div');
      child.className = 'checkout__product';

      const price = parseFloat(item.price);
      const discountPercent = parseFloat(item.discount);

      const discountedPrice = Math.round(price - (price * discountPercent / 100));

      child.innerHTML = `
        <div class="checkout__image-wraper">
          <div class="checkout__number">
            <span class="num">${item.amount}</span>
          </div>
          <div class="img">
            <img src="${item.img1}" alt="" >
          </div>
        </div>
        <div class="checkout__info-wraper">
          <div class="name-wraper">
            <p class="name">${item.name}</p>
            <p class="color">Modeli : ${item.color}</p>
            <p class="size">Masa : ${item.size}</p>
            <p class="discount">${item.discount}% Ulje</p>
          </div>
          <p class="price">${discountedPrice*item.amount}.00 Lek</p>
        </div>
      `;

      this.checkoutParent.appendChild(child);
    })
  }

  updateNumber () {
    let totalItems = this.localData.length;
    this.cartNumber.innerHTML = totalItems;
    this.cartNumberMobile.innerHTML = totalItems;
    const total = this.fullData.reduce((sum, item) => {
      const price = Number(item.price);
      const discount = Number(item.discount);

      const discountedPrice =
        price - (price * discount / 100);

      return sum + (discountedPrice * item.amount);
    }, 0);

    this.totalAmount.innerHTML = `${total.toFixed(2)} Lek`;
    this.subtotalAmount.innerHTML = `${total.toFixed(2)} Lek`;
    this.subtotalQuantity.innerHTML = `Subtotali - ${totalItems} Produkte`
  }
}

const checkout = new Checkout();

window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    window.location.reload();
  }
});


(async () => {
  await wishlist.getData();

  await checkout.getAuthUser();
  await checkout.getData();
  await checkout.mergeData();
  checkout.updateCart();
  checkout.eventLisntener();
})();