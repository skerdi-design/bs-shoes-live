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



const cartButt = document.querySelector("#navbar-cart-butt");
const removeMenuButt = document.querySelector('#remove-menu-butt');
const cartButtMobile = document.querySelector("#navbar-cart-butt-mobile");
// const removeButt = document.querySelector("#remove-overlay-butt");
const overlayOption = document.querySelector("#overlay-option");
const overlay = document.querySelector('.overlay');

let menuOverlay = document.querySelector('.js-menu-overlay');
let menuOverlayButt = document.querySelector(".js-menu-overlay-butt");
let removeButt = document.querySelector(".js-remove-menu");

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

removeButt.addEventListener('click',()=>{
  overlayOption.classList.remove('open');
  overlay.classList.remove('open')
})
// cartButt.addEventListener('click',()=>{
//   overlayOption.classList.toggle('open');
//   overlay.classList.toggle('open')
// })
// cartButtMobile.addEventListener('click',()=>{
//   overlayOption.classList.toggle('open');
//   overlay.classList.toggle('open')
// })
overlay.addEventListener('click',()=>{
  overlayOption.classList.remove('open');
  overlay.classList.remove('open')
})


// class CartPage {

//   constructor(){
//     this.localData = [];
//     this.data = [];
//     this.fullData = [];

//     this.cartParent = document.querySelector('.js-cartPage-parent');
//   }


//   async getData(){

//     this.localData = JSON.parse(localStorage.getItem('cart')) || [];
    
//     const items = this.localData.map(item=>({
//       variant_id:item.variant_id,
//       size_id:item.size_id
//     }))

//     try {
//       const response = await fetch('/cart/products', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify(items)
//       });

//       const data = await response.json();
//       this.data = data;
//       // console.log(this.data);
      

//     } catch (error) {
//       console.error(error);
//     }
//   }

//   mergeData(){
//     console.log(this.localData,this.data);
    
//     this.fullData = this.data.map(product => {
//       const uid =
//         product.product_id +
//         product.variant_id +
//         product.size_id;

//       const match = this.localData.find(item => item.uid === uid);

//       return {
//         ...product,
//         amount: match ? match.amount : 0,
//         uid:uid
//       };
//     });

//     console.log(this.fullData);
//   }

//   updateCart(){
//     this.fullData.forEach(item=>{
//       let child = document.createElement('div');
//       child.className = 'cart__product';
//       child.innerHTML = `
//         <div class="line"></div>
//         <div class="cart__image-parent">
//           <img src="${item.img1}" alt="" class="img">
//         </div>
//         <div class="cart__info-parent">
//           <p class="remove">Hiq</p>
//           <div class="buttons-wraper">
//             <div class="butt"><span>-</span></div>
//             <div class="amount-butt"><span>1</span></div>
//             <div class="butt"><span>+</span></div>
//           </div>
//           <div class="cart__left-container">
//             <h2 class="name">${item.name}</h2>
//             <p class="model">Modeli : ${item.color}</p>
//             <p class="size">Masa : ${item.size}</p>
//             <p class="discount">Ulje ${item.discount}%</p>
//           </div>
//           <div class="cart__right-container">
//             <div class="price-wraper">
//               <p class="price">${item.price*item.amount}.00 Lek <span>${item.price}</span></p>
//             </div>
//             <p class="date">25/02/2026</p>
//           </div>
//         </div>
//       `;

//       this.cartParent.appendChild(child);
//     })
//   }
// }

// let cartPage = new CartPage();



class Cart {

  constructor () {
    this.localData = [];
    this.data = [];
    this.fullData = [];

    this.cartAmount = 0;

    this.cartOverlay = document.querySelector('#overlay-option');
    this.removeOverlayButt = this.cartOverlay.querySelector('.js-remove-butt');
    this.overlay = document.querySelector('.overlay');
    this.openCartButt = document.querySelectorAll('.js-openCart-butt');

    // this.cartParent = document.querySelector('.js-cart-parent');
    this.cartParent = document.querySelector('.js-cartPage-parent');
    this.cartNumber = document.querySelector('.js-cart-number');
    this.cartNumberMobile = document.querySelector('.js-cart-number-mobile');

    this.totalAmount = document.querySelector('.js-total-amount');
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
    console.log(this.localData, this.data);

    this.fullData = this.data.map(product => {

      const uid = `${product.product_id}${product.variant_id}${product.size_id}`;

      const match = this.localData.find(item => item.uid === uid);

      let amount = match ? match.amount : 0;

      // ===============================
      // STOCK VALIDATION LOGIC
      // ===============================
      const stock = Number(product.stock);

      if (stock <= 0) {
        amount = 0;
      } else if (amount > stock) {
        amount = stock;
      }

      return {
        ...product,
        amount,
        uid
      };
    });

    // ===============================
    // SYNC BACK TO LOCAL STORAGE
    // ===============================
    this.localData = this.fullData.map(item => ({
      uid: item.uid,
      variant_id: item.variant_id,
      size_id: item.size_id,
      amount: item.amount
    }));

    localStorage.setItem('cart', JSON.stringify(this.localData));

    console.log(this.fullData);
  }

  async addProduct (product,stock) {

    let index = this.localData.findIndex(item => item.uid == product.uid);

    if(index >= 0){   
      if(this.localData[index].amount + product.amount <=  stock){
        this.localData[index].amount = this.localData[index].amount + product.amount;
      }else{
        this.localData[index].amount = stock;
      }
    }else{
      this.localData.push(product);
    }

    localStorage.setItem('cart',JSON.stringify(this.localData));

    await this.getData();
    this.mergeData();
    this.updateCart();

    this.openCart();

    return this.localData;
  }

  updateCart(){
    // this.cartParent.innerHTML = '';

    this.checkTotal();

    this.updateNumber ();
    // this.recalculateCart();

    this.fullData.forEach(item=>{
      
      let child = document.createElement('div');
      child.className = 'cart__product';

      const price = parseFloat(item.price);
      const discountPercent = parseFloat(item.discount);

      const discountedPrice = Math.round(price - (price * discountPercent / 100));


      
      const optimizedImg = item.img1.replace(
        "/upload/",
        "/upload/f_auto,q_auto,w_130/"
      );
      child.innerHTML = `
        <div class="line"></div>
        <div class="cart__image-parent">
          <img src="${optimizedImg}" alt="${item.name}" class="img">
        </div>
        <div class="cart__info-parent">
          <p data-remove="remove" class="remove">Hiq</p>
          <div class="buttons-wraper ${item.stock>0?'':'out'}">
            <div class="butt" data-subtract="subtract"><span>-</span></div>
            <div class="amount-butt"><span class="num">${item.stock>0?item.amount:'Out'}</span></div>
            <div class="butt" data-add="add"><span>+</span></div>
          </div>
          <div class="cart__left-container">
            <a href="/product/${item.product_id}/${item.variant_id}" class="name">${item.name}</a>
            <p class="model">Modeli : ${item.color}</p>
            <p class="size">Masa : ${item.size}</p>
            <p class="discount">Ulje ${item.discount}%</p>
          </div>
          <div class="cart__right-container">
            <div class="price-wraper">
              <p class="price">${discountedPrice*item.amount}.00 Lek <span>${discountedPrice.toFixed(2)} Lek</span></p>
            </div>
            <p class="date">25/02/2026</p>
          </div>
        </div>
      `;

      child.addEventListener('click',(e)=>{
        if(e.target.hasAttribute('data-remove')){
          this.localData = this.localData.filter(
            x => x.uid != item.uid
          );

          this.fullData = this.fullData.filter(
            x => x.uid != item.uid
          );

          localStorage.setItem(
            'cart',
            JSON.stringify(this.localData)
          );

          child.remove();
          // this.updateNumber();
          // this.updateTotal();
          this.recalculateCart();
          this.checkTotal();

        }
        if(e.target.hasAttribute('data-add')){
          if(item.amount < item.stock){
            let index = this.localData.findIndex(x => x.uid == item.uid);
            this.localData[index].amount++;
            item.amount++;
            localStorage.setItem('cart',JSON.stringify(this.localData));
            let num = child.querySelector('.num').innerHTML = this.localData[index].amount;
            this.getData();
            // this.updateNumber();
            // this.updateTotal();
            this.recalculateCart();
          }else{
            return;
          }
        }
        if(e.target.hasAttribute('data-subtract')){
          if(item.amount > 1){
            let index = this.localData.findIndex(x => x.uid == item.uid);
            this.localData[index].amount--;
            item.amount--;
            localStorage.setItem('cart',JSON.stringify(this.localData));
            let num = child.querySelector('.num').innerHTML = this.localData[index].amount;
            this.getData();
            // this.updateNumber();
            // this.updateTotal();
            this.recalculateCart();
          }else if(item.amount == 1){
            return;
          }
        }

      })

      this.cartParent.appendChild(child);
    })
  }

  async validateLocalStorage() {
    const validUids = new Set(
      this.data.map(item =>
        `${item.product_id}${item.variant_id}${item.size_id}`
      )
    );

    this.localData = this.localData.filter(item =>
      validUids.has(item.uid)
    );

    localStorage.setItem(
      'cart',
      JSON.stringify(this.localData)
    );
  }

  updateNumber () {
    console.log(this.totalAmount);
    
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
  }

  updateTotal() {
    const total = this.fullData.reduce((sum, item) => {
      const price = Number(item.price);
      const discount = Number(item.discount);

      const discountedPrice =
        price - (price * discount / 100);

      return sum + (discountedPrice * item.amount);
    }, 0);

    console.log(this.totalAmount);
    
    this.totalAmount.innerHTML = `${total.toFixed(2)} Lek`;
  }

  recalculateCart() {
    const total = this.fullData.reduce((sum, item) => {
      const price = Number(item.price);
      const discount = Number(item.discount);

      const discounted = price - (price * discount / 100);

      return sum + (discounted * item.amount);
    }, 0);

    this.totalAmount.innerHTML = `${total.toFixed(2)} Lek`;

    const totalItems = this.localData.reduce((sum, item) => sum + item.amount, 0);
    this.cartNumber.innerHTML = totalItems;
    this.cartNumberMobile.innerHTML = totalItems;
  }

  checkTotal(){
    if(this.localData.length != 0) return;
    
    let emptyCard = document.createElement('div');
    emptyCard.className = 'goBack';

    emptyCard.innerHTML = `
    <p>shporta eshte bosh!</p>
    <a href="/shop">
      <span>Kthehu tek Dyqani</span>
    </a>
    `;

    this.cartParent.appendChild(emptyCard);



    console.log('no total in the card');
    
  }
}

const cart = new Cart();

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


// window.addEventListener('pageshow', (event) => {
//   if (event.persisted) {
//     window.location.reload();
//   }
// });


(async () => {
  await wishlist.getData();
  await wishlist.fetchData();

  await cart.getData();
  await cart.validateLocalStorage();
  await cart.mergeData();
  
  cart.updateCart();


  // await cartPage.getData();
  // await cartPage.mergeData();
  // cartPage.updateCart();
})();