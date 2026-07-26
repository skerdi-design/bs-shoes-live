const navbar = document.querySelector('.navBar');
const navbarDesktop = navbar.querySelector('.navBar--desktop');

let username;
let returned = false;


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
    this.data = [];

    this.wishlistNumber = document.querySelector('.js-wishlist-number');
    this.wishlistNumberMobile = document.querySelector('.js-wishlist-number-mobile');

    this.wishlistParent = document.querySelector('.js-wishlist-parent');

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

  async fetchData(){
  this.localData = JSON.parse(localStorage.getItem('wishlist')) || [];

  const items = this.localData.map(item => item.variant_id);

  try {
    const response = await fetch('/inventory/by-variants', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        variant_ids: items
      })
    });

    const data = await response.json();
    this.data = data.data || [];

    const validUids = new Set(
      this.data.map(item =>
        `${item.product_id}${item.variant_id}`
      )
    );

    this.localData = this.localData.filter(item =>
      validUids.has(item.uid)
    );

    localStorage.setItem(
      'wishlist',
      JSON.stringify(this.localData)
    );

    this.updateNumber();

  } catch (error) {
    console.error(error);
  }
}

  checkWishlist(uid){
    let index = this.localData.findIndex(item => item.uid == uid);
    if(index >= 0){
      return true;
    }
    return false;
  }

  buildWishlist(){
    this.wishlistParent.innerHTML = '';
    this.data.forEach(item=>{
      const ele = document.createElement('a');
      ele.className = 'card';
      console.log(item);
      
      ele.href = `/product/${item.product_id}/${item.variant_id}`;

      let uid = `${item.product_id}${item.variant_id}`;
      let result = this.checkWishlist(uid);

      const price = parseFloat(item.price);
      const discountPercent = parseFloat(item.discount);

      const discountedPrice = Math.round(price - (price * discountPercent / 100));

      const optimizedImg = item.img1.replace(
        "/upload/",
        "/upload/f_auto,q_auto,w_250/"
      );

      ele.innerHTML = `
        <div class="card__image-parent">
        <div class="card__image-child">
          <img class="image" src="${optimizedImg}" alt="${item.name}">
        </div>
        <div class="card__wishlist ${result?'clicked':''}" data-wishlist="${item.inventory_id}">
          <svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15.0001 26.4646L14.6251 26.3021C8.73757 23.6896 2.47507 18.5646 2.50007 11.9896C2.51257 8.11461 4.66257 5.00211 8.10007 3.90211C10.7376 3.05211 13.1501 3.68961 15.0001 5.70211C16.8501 3.68961 19.2626 3.05211 21.9001 3.90211C25.3376 5.01461 27.4876 8.11461 27.5001 12.0021C27.5376 18.5646 21.2626 23.6896 15.3751 26.3021L15.0001 26.4646ZM10.3126 5.40211C9.78757 5.40211 9.25007 5.48961 8.67507 5.67711C5.51257 6.68961 4.37507 9.61461 4.37507 12.0021C4.35007 17.5271 10.0001 22.0896 15.0001 24.4021C20.0001 22.0896 25.6501 17.5271 25.6251 12.0021C25.6251 9.61461 24.4751 6.70211 21.3251 5.67711C19.0876 4.95211 17.2251 5.65211 15.7751 7.72711L15.0001 8.82711L14.2251 7.72711C13.1501 6.17711 11.8376 5.38961 10.3126 5.38961V5.40211Z" fill="#7A3030"/>
          </svg>
        </div>
        <a href="/product/${item.product_id}/${item.variant_id}" class="card__cart-button">
          <span class="text">Shto ne shporte</span>
        </a>
        <div class="card__status ${Number(item.total_stock)==0?'stock':''}">
          <p class="text-new">New</p>
          <p class="text-sale">Ulje 20%</p>
          <p class="text-stock">Sold out</p>
        </div>
      </div>

      <div class="card__info-parent">
        <div class="card__name-wraper">
          <p class="name">${item.name}</p>
          <p class="price">${discountedPrice} Lek</p>
        </div>
        <div class="card__color-wraper">
          <p class="type">${item.categorie}</p>
          <p class="discount">${item.discount>0?price+" Lek":''}</p>
        </div>
      </div>
      `;

      ele.addEventListener('click',(e)=>{
        console.log(e.target.hasAttribute('data-wishlist'));
        if(e.target.hasAttribute('data-wishlist')){
          e.preventDefault();
          let product = {
            product_id:item.product_id,
            variant_id:item.variant_id,
            uid:`${item.product_id}${item.variant_id}`,
          };

          let result = this.addWishlist(product);
          
          console.log(result);
          if(result){
            ele.querySelector('.card__wishlist').classList.add('clicked');
          }else{
            ele.querySelector('.card__wishlist').classList.remove('clicked');
          }
        }
      })

      this.wishlistParent.appendChild(ele);

    })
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

    this.totalAmount = document.querySelector('.js-total-amountCheck');
    this.subtotalAmount = document.querySelector('.js-subtotal-amount');
    this.subtotalQuantity = document.querySelector('.js-submit-quantity');

    this.checkboxWraper = document.querySelector('.js-checkbox-wraper');

    this.warningMessage = document.querySelector('.js-warning-message');
    this.warningMessageText = document.querySelector('.js-warning-message-text');
    this.warningTimer = null;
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

      this.emailInput.value = '/';
      this.emailInput.style.pointerEvents = 'none';
      this.emailInput.style.opacity = '0.7';

      this.checkboxWraper.classList.add('visible');

      this.user = data.username;

    }else{
      console.log(data.message);
    }
  }

  validateCredentials(){
    const inputs = [
      this.nameInput,
      this.surnameInput,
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
          user_email: this.emailInput.value.toLowerCase(),
          created_from:this.user?'Bs_Shoes':'User',
          returned:returned
        },

        items: items
      };

      // console.log(data);
      
      const createOrder = async () => {
        const response = await fetch('/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify(data)
        });

        const result = await response.json();
        console.log(result.success);
        if(result.success){
          localStorage.removeItem('cart');

          if(!username){
            window.location.href = `/user-order?order=${result.order.id}`;
          }else{
            window.location.href = `/shop`;
          }
        }else{

          if(result.message == 'Orders are only available within Albania.'){
            this.warningMessageText.innerHTML = 'Porosite pranohet vetem ne Shqiperi!';

            clearTimeout(this.warningTimer);
            // show warning
            this.warningMessage.classList.add('open');

            // hide after 3 seconds
            this.warningTimer = setTimeout(() => {
                this.warningMessage.classList.remove('open');
            },4000);
          }else{
            this.warningMessageText.innerHTML = 'Nje nga produktet nuk ndodhet ne gjendje!'

            clearTimeout(this.warningTimer);
            // show warning
            this.warningMessage.classList.add('open');

            // hide after 3 seconds
            this.warningTimer = setTimeout(() => {
                this.warningMessage.classList.remove('open');
            },4000);
          }

        }
      }
      
      createOrder();
    })

    this.checkboxWraper.addEventListener('input',(e)=>{
      // console.log(e);
      if(returned){
        returned = false;
      }else{
        returned = true;
      }
      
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

      console.log(match);
      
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

      const optimizedImg = item.img1.replace(
        "/upload/",
        "/upload/f_auto,q_auto,w_130/"
      );

      console.log(item);
      

      child.innerHTML = `
        <div class="checkout__image-wraper">
          <div class="checkout__number ${item.stock>0?'':'out'}">
            <span class="num">${item.stock>0?item.amount:'shitur'}</span>
          </div>
          <div class="img">
            <img src="${optimizedImg}" alt="${item.name}" >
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

    console.log(total,this.totalAmount);
    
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
window.addEventListener('load', () => {
  document.querySelectorAll('form').forEach(form => {
    form.reset();
  });
});

async function getAuthUser () {
  const res = await fetch('/user');
  const data = await res.json();
  if(data.success){
    console.log(data.username);
    document.querySelector('.js-coyright-text').innerHTML = data.username;
    username = data.username;
  }else{
    console.log(data.message);
  }
}

(async () => {
  await wishlist.getData();
  await wishlist.fetchData();

  await checkout.getAuthUser();
  await checkout.getData();
  await checkout.mergeData();
  checkout.updateCart();
  checkout.eventLisntener();

  getAuthUser();
})();