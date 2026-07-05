const navbar = document.querySelector('.navBar');
const navbarDesktop = navbar.querySelector('.navBar--desktop');
const heroContent = document.querySelector('#hero-content');
const categorySection = document.querySelector('#category-section');
const categories = document.querySelector('#categories');
const sliderSection = document.querySelector('#slider-section');
const sliderDom = document.querySelector('#slider');
const catalogSection = document.querySelector('#catalog-section');
const catalogDom = document.querySelector('#catalog');
const sales = document.querySelector('#sales');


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
observer.observe(heroContent);
observer.observe(categorySection);
observer.observe(categories);
observer.observe(sliderSection);
observer.observe(sliderDom);
observer.observe(catalogSection);
observer.observe(catalogDom);
observer.observe(sales);


let menuOverlay = document.querySelector('.js-menu-overlay');
let menuOverlayButt = document.querySelector(".js-menu-overlay-butt");
let removeButt = document.querySelector(".js-remove-menu");
let overlay = document.querySelector('.overlay');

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



const categoriesSlide = new Splide('#categories-slide',{
  arrows: false,
  pagination: false,
  flickMaxPages: 1,
  breakpoints: {
    6000: {
      perPage: 6,
      gap: '16px',
      drag: false,
    },
    1100: {
      perPage: 5,
      gap: '12px',
      drag: true,
    },
    1024: {
      perPage: 4,
      gap: '12px',
      drag: true,
    },
    768: {
      perPage: 3,
      gap: '8px',
      drag: true,
    },
    425: {
      perPage: 2,
      gap: '8px',
      drag: true,
    },
  },
})


categoriesSlide.mount();

const buttons = document.querySelectorAll('.categories__label');
buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const index = Number(btn.dataset.index);
    categoriesSlide.go(index);
  });
});

const inputs = document.querySelectorAll('.categories__input');
function setSlide(index) {
  inputs[index].checked = true;
}
categoriesSlide.on('moved', (newIndex) => {
  inputs[newIndex].checked = true;
});



const sliderSlide = new Splide('#slider-slide',{
  arrows: false,
  pagination: false,
  flickMaxPages: 1,
  drag: 'free',
  snap: false,
  flickPower: 200,
  autoWidth: true,
  gap: '16px',
});


sliderSlide.mount();


const heroSlider = document.querySelectorAll('#hero-slider');
const heroTrack = document.querySelector(".hero__images-track");

let counter = 0;
setInterval(() => {

  counter ++;
  heroTrack.style.transition = 'all 0.5s cubic-bezier(0.86,0,0.07,1)';
  heroTrack.style.transform = `translateX(-${counter*25}%)`;
  if(counter+1>3){
    setTimeout(() => {
      heroTrack.style.transition = "none";
      heroTrack.style.transform = `translateX(-0vw)`;
    }, 600);
  }
  if(counter -1 >= 0){
    heroSlider[counter-1].classList.remove('animating');
  }
  if(counter > 2) counter = 0;
  heroSlider[counter].classList.add('animating');
}, 7000);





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

    this.cartParent = document.querySelector('.js-cart-parent');
    this.cartNumber = document.querySelector('.js-cart-number');
    this.cartNumberMobile = document.querySelector('.js-cart-number-mobile');

    this.totalAmount = document.querySelector('.js-total-amount');
  }

  openCart () {
    this.cartOverlay.classList.add('open');
    this.overlay.classList.add('open');
  }

  closeOverlay () {
    this.cartOverlay.classList.remove('open');
    this.overlay.classList.remove('open');
  }

  eventListener () {
    this.overlay.addEventListener('click',(e)=>{
      this.closeOverlay();
    })
    this.removeOverlayButt.addEventListener('click',(e)=>{
      this.closeOverlay();
    })
    this.openCartButt.forEach(butt=>{
      butt.addEventListener('click',(e)=>{ 
        this.openCart();
      })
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
    
    this.fullData = this.data.map(product => {

      const uid = `${product.product_id}${product.variant_id}${product.size_id}`;

      const match = this.localData.find(item => item.uid === uid);

      let amount = match ? match.amount : 0;
      const stock = Number(product.stock);

      // =========================
      // STOCK VALIDATION
      // =========================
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

    // =========================
    // CLEAN LOCAL STORAGE
    // =========================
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
    this.cartParent.innerHTML = '';

    this.updateNumber ();

    this.fullData.forEach(item=>{
      const optimizedImg = item.img1.replace(
        "/upload/",
        "/upload/f_auto,q_auto,w_120/"
      );
  
      let child = document.createElement('div');
      child.className = 'cart-overlay__items__wraper';
      child.innerHTML = `
        <div class="line"></div>
        <div class="cart-overlay__items__image-parent">
          <img src="${optimizedImg}" alt="${item.name}">
        </div>
        <div class="cart-overlay__items__info-parent">
          <button data-remove="remove" class="cart-overlay__items__remove-butt">Hiq</button>
          <div class="cart-overlay__items__child">
            <a href="/product/${item.product_id}/${item.variant_id}" class="model">${item.name} <span>${item.color}</span> <span>${item.size}</span></a>
          </div>
          <div class="cart-overlay__items__child">
            <p class="price">${item.price} Lek <span>*${item.amount}</span></p>
          </div>
          <div class="cart-overlay__items__child">
            <div class="buttons-wraper ${item.stock>0?'':'out'}">
              <button class="butt" data-subtract="subtract">-</button>
              <button class="num">${item.stock>0?item.amount:'Out'}</button>
              <button class="butt" data-add="add">+</button>
            </div>
          </div>
        </div>
      `;

      child.addEventListener('click',(e)=>{
        if(e.target.hasAttribute('data-remove')){
          let result = this.localData.filter(x => x.uid != item.uid);
          this.localData = result;
          this.fullData = this.fullData.filter(
            x => x.uid !== item.uid
          );
          localStorage.setItem('cart',JSON.stringify(this.localData));
          child.remove();

          this.getData();
          this.updateNumber ();
          this.updateTotal();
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
            this.updateTotal();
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
            this.updateTotal();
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
    this.updateNumber();
  }

  updateTotal() {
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




class Slider {

  constructor () {
    this.sliderData = [];

    this.sliderDom = document.querySelectorAll('.slider__card');
  }

  buildSlider () {
    this.sliderData.forEach((child,index)=>{
      let ele = document.createElement('a');
      ele.className = 'card';
      ele.href = `/product/${child.product_id}/${child.inventory_id}`;

      let uid = `${child.product_id}${child.inventory_id}`;
      let result = wishlist.checkWishlist(uid);
      
      const price = parseFloat(child.price);
      const discountPercent = parseFloat(child.discount);

      const discountedPrice = Math.round(price - (price * discountPercent / 100));

      const optimizedImg = child.img1.replace(
        "/upload/",
        "/upload/f_auto,q_auto,w_250/"
      );

      ele.innerHTML = `
        <div class="card__image-parent">
        <div class="card__image-child">
          <img class="image" src="${optimizedImg}" alt="${child.name}">
        </div>
        <div class="card__wishlist ${result?'clicked':''}" data-wishlist="${child.inventory_id}">
          <svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15.0001 26.4646L14.6251 26.3021C8.73757 23.6896 2.47507 18.5646 2.50007 11.9896C2.51257 8.11461 4.66257 5.00211 8.10007 3.90211C10.7376 3.05211 13.1501 3.68961 15.0001 5.70211C16.8501 3.68961 19.2626 3.05211 21.9001 3.90211C25.3376 5.01461 27.4876 8.11461 27.5001 12.0021C27.5376 18.5646 21.2626 23.6896 15.3751 26.3021L15.0001 26.4646ZM10.3126 5.40211C9.78757 5.40211 9.25007 5.48961 8.67507 5.67711C5.51257 6.68961 4.37507 9.61461 4.37507 12.0021C4.35007 17.5271 10.0001 22.0896 15.0001 24.4021C20.0001 22.0896 25.6501 17.5271 25.6251 12.0021C25.6251 9.61461 24.4751 6.70211 21.3251 5.67711C19.0876 4.95211 17.2251 5.65211 15.7751 7.72711L15.0001 8.82711L14.2251 7.72711C13.1501 6.17711 11.8376 5.38961 10.3126 5.38961V5.40211Z" fill="#7A3030"/>
          </svg>
        </div>
        <a href="/product/${child.product_id}/${child.inventory_id}" class="card__cart-button">
          <span class="text">Shto ne shporte</span>
        </a>
        <div class="card__status ${Number(child.total_stock)==0?'stock':''}">
          <p class="text-new">New</p>
          <p class="text-sale">Ulje 20%</p>
          <p class="text-stock">Sold out</p>
        </div>
      </div>

      <div class="card__info-parent">
        <div class="card__name-wraper">
          <p class="name">${child.name}</p>
          <p class="price">${discountedPrice} Lek</p>
        </div>
        <div class="card__color-wraper">
          <p class="type">${child.categorie}</p>
          <p class="discount">${child.discount>0?price+" Lek":''}</p>
        </div>
      </div>
      `;

      ele.addEventListener('click',(e)=>{
        console.log(e.target.hasAttribute('data-wishlist'));
        if(e.target.hasAttribute('data-wishlist')){
          e.preventDefault();
          let product = {
            product_id:child.product_id,
            variant_id:child.inventory_id,
            uid:`${child.product_id}${child.inventory_id}`,
          };

          let result = wishlist.addWishlist(product);
          
          console.log(result);
          if(result){
            ele.querySelector('.card__wishlist').classList.add('clicked');
          }else{
            ele.querySelector('.card__wishlist').classList.remove('clicked');
          }
        }
      })



      this.sliderDom[index]?.appendChild(ele);
    })
  }

  async getData () {
    const response = await fetch(`/fullSliderData`);
    const data = await response.json();
    console.log(data);
    return data;
  }

  async getRecomendetData (p_id,g_id,c_id,m_id) {
    const params = new URLSearchParams({
      product_id: p_id,
      gender_id: g_id,
      categorie_id: c_id,
      material_id: m_id,
      limit: '20',
    });
    ///recommended-products?product_id=25&gender_id=1&categorie_id=3&material_id=2&limit=12
    const response = await fetch(`/recommended-products?${params}`);
    const data = await response.json();
    return data;
  }

}
const slider = new Slider();

class Catalog {

  constructor () {
    this.catalogData = [];

    this.catalogDom = document.querySelectorAll('.catalog__child');

  }

  buildCatalog () {
    this.catalogData.forEach((child,index)=>{
      let ele = document.createElement('a');
      ele.className = 'card';
      ele.href = `/product/${child.product_id}/${child.inventory_id}`;

      let uid = `${child.product_id}${child.inventory_id}`
      let result = wishlist.checkWishlist(uid);
      
      const price = parseFloat(child.price);
      const discountPercent = parseFloat(child.discount);

      const discountedPrice = Math.round(price - (price * discountPercent / 100));

      const optimizedImg = child.img1.replace(
        "/upload/",
        "/upload/f_auto,q_auto,w_320/"
      );

      ele.innerHTML = `
        <div class="card__image-parent">
        <div class="card__image-child">
          <img class="image" src="${optimizedImg}" alt="${child.name}">
        </div>
        <div class="card__wishlist ${result?'clicked':''}" data-wishlist="${child.inventory_id}">
          <svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15.0001 26.4646L14.6251 26.3021C8.73757 23.6896 2.47507 18.5646 2.50007 11.9896C2.51257 8.11461 4.66257 5.00211 8.10007 3.90211C10.7376 3.05211 13.1501 3.68961 15.0001 5.70211C16.8501 3.68961 19.2626 3.05211 21.9001 3.90211C25.3376 5.01461 27.4876 8.11461 27.5001 12.0021C27.5376 18.5646 21.2626 23.6896 15.3751 26.3021L15.0001 26.4646ZM10.3126 5.40211C9.78757 5.40211 9.25007 5.48961 8.67507 5.67711C5.51257 6.68961 4.37507 9.61461 4.37507 12.0021C4.35007 17.5271 10.0001 22.0896 15.0001 24.4021C20.0001 22.0896 25.6501 17.5271 25.6251 12.0021C25.6251 9.61461 24.4751 6.70211 21.3251 5.67711C19.0876 4.95211 17.2251 5.65211 15.7751 7.72711L15.0001 8.82711L14.2251 7.72711C13.1501 6.17711 11.8376 5.38961 10.3126 5.38961V5.40211Z" fill="#7A3030"/>
          </svg>
        </div>
        <a href="/product/${child.product_id}/${child.inventory_id}" class="card__cart-button">
          <span class="text">Shto ne shporte</span>
        </a>
        <div class="card__status ${Number(child.total_stock)==0?'stock':'new'}">
          <p class="text-new">New</p>
          <p class="text-sale">Ulje 20%</p>
          <p class="text-stock">Sold out</p>
        </div>
      </div>

      <div class="card__info-parent">
        <div class="card__name-wraper">
          <p class="name">${child.name}</p>
          <p class="price">${discountedPrice} Lek</p>
        </div>
        <div class="card__color-wraper">
          <p class="type">${child.categorie}</p>
          <p class="discount">${child.discount>0?price+" Lek":''}</p>
        </div>
      </div>
      `;

      ele.addEventListener('click',(e)=>{
        console.log(e.target.hasAttribute('data-wishlist'));
        if(e.target.hasAttribute('data-wishlist')){
          e.preventDefault();
          let product = {
            product_id:child.product_id,
            variant_id:child.inventory_id,
            uid:`${child.product_id}${child.inventory_id}`,
          };

          let result = wishlist.addWishlist(product);
          
          console.log(result);
          if(result){
            ele.querySelector('.card__wishlist').classList.add('clicked');
          }else{
            ele.querySelector('.card__wishlist').classList.remove('clicked');
          }
        }
      })

      this.catalogDom[index]?.appendChild(ele);
    })
  }

  async getData () {
    const response = await fetch(`/fullCatalogData`);
    const data = await response.json();
    console.log(data);
    return data;
  }

}
const catalog = new Catalog();




let salesCards = document.querySelectorAll('.js-cards');

async function getSalesData() {
  const response = await fetch(`/sales-data`);
  const data = await response.json();
  console.log(data);
  return data;
}

let salesData;

function updateSales () {
  salesCards.forEach(card=>{
    updateContent(card.getAttribute('data-number'),card);
  })
}

function updateContent(number,ele){

  switch (number) {
    case '1': {
      let lowQualityUrl = salesData.image1.replace(
        '/upload/',
        '/upload/q_auto:low,f_auto/'
      );
      ele.querySelector('.image-container').style.backgroundImage = `url('${lowQualityUrl}')`;
      ele.querySelector('h3').innerHTML = salesData.text1;
      break;
    }
    case '2': {
      let lowQualityUrl = salesData.image2.replace(
        '/upload/',
        '/upload/q_auto:low,f_auto/'
      );
      ele.querySelector('.image-container').style.backgroundImage = `url('${lowQualityUrl}')`;
      ele.querySelector('.discount-text').innerHTML = `${salesData.text2}<span>%</span> Ulje`;
      break;
    }
    case '3': {
      let lowQualityUrl = salesData.image3.replace(
        '/upload/',
        '/upload/q_auto:low,f_auto/'
      );
      ele.querySelector('.image-container').style.backgroundImage = `url('${lowQualityUrl}')`;
      ele.querySelector('h3').innerHTML = salesData.text3;
      break;
    }
    case '4': {
      let lowQualityUrl = salesData.image4.replace(
        '/upload/',
        '/upload/q_auto:low,f_auto/'
      );
      ele.querySelector('.image-container').style.backgroundImage = `url('${lowQualityUrl}')`;
      ele.querySelector('p').innerHTML = salesData.text4;
      break;
    }
    default:
      break;
  }
}

// window.addEventListener('pageshow', (event) => {
//   if (event.persisted) {
//     window.location.reload();
//   }
// });

(async () => {
  await wishlist.getData();
  await wishlist.fetchData();

  await cart.getData();
  await cart.mergeData();
  cart.updateCart();
  cart.eventListener();
  cart.validateLocalStorage();

  slider.sliderData =  await slider.getData();
  slider.buildSlider();

  catalog.catalogData = await catalog.getData();
  catalog.buildCatalog();

  salesData = await getSalesData();
  updateSales();

})();