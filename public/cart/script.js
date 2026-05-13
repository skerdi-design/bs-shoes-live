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
    this.cartParent.innerHTML = '';

    this.updateNumber ();

    this.fullData.forEach(item=>{
      let child = document.createElement('div');
      child.className = 'cart__product';

      const price = parseFloat(item.price);
      const discountPercent = parseFloat(item.discount);

      const discountedPrice = Math.round(price - (price * discountPercent / 100));

      child.innerHTML = `
        <div class="line"></div>
        <div class="cart__image-parent">
          <img src="${item.img1}" alt="" class="img">
        </div>
        <div class="cart__info-parent">
          <p data-remove="remove" class="remove">Hiq</p>
          <div class="buttons-wraper">
            <div class="butt" data-subtract="subtract"><span>-</span></div>
            <div class="amount-butt"><span class="num">${item.amount}</span></div>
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
          let result = this.localData.filter(x => x.uid != item.uid);
          this.localData = result;
          localStorage.setItem('cart',JSON.stringify(this.localData));
          child.remove();

          this.updateNumber ();
        }
        if(e.target.hasAttribute('data-add')){
          if(item.amount < item.stock){
            let index = this.localData.findIndex(x => x.uid == item.uid);
            this.localData[index].amount++;
            item.amount++;
            localStorage.setItem('cart',JSON.stringify(this.localData));
            let num = child.querySelector('.num').innerHTML = this.localData[index].amount;
            this.getData();
            this.updateNumber();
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
            this.updateNumber();
          }else if(item.amount == 1){
            return;
          }
        }

      })

      this.cartParent.appendChild(child);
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
  }
}

const cart = new Cart();



(async () => {
  await cart.getData();
  await cart.mergeData();
  cart.updateCart();

  // await cartPage.getData();
  // await cartPage.mergeData();
  // cartPage.updateCart();
})();