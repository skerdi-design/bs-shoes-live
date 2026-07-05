let screenWidth = window.innerWidth;
let screenHeight = window.innerHeight;

window.addEventListener('resize', () => {
  screenWidth = window.innerWidth;
  screenHeight = window.innerHeight;
});



const navbar = document.querySelector('.navBar');
const navbarDesktop = navbar.querySelector('.navBar--desktop');
const shop1 = document.querySelector('#shop');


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
observer.observe(shop1);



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




// class Wishlist {
//   constructor () {
//     this.localData = [];

//     this.wishlistNumber = document.querySelector('.js-wishlist-number');
//     this.wishlistNumberMobile = document.querySelector('.js-wishlist-number-mobile');

//   }

//   getData () {
//     this.localData = JSON.parse(localStorage.getItem('wishlist')) || [];
//     this.updateNumber();
//   }

//   updateNumber () {
//     let totalItems = this.localData.length;
//     this.wishlistNumber.innerHTML = totalItems;
//     this.wishlistNumberMobile.innerHTML = totalItems;
//   }

//   addWishlist (product) {
//     let index = this.localData.findIndex(item => item.uid == product.uid);

//     if(index >= 0){
//       let array = this.localData.filter(item => item.uid != product.uid);
//       this.localData = array;
//       console.log(this.localData);
//       localStorage.setItem('wishlist',JSON.stringify(this.localData));
//       this.updateNumber();
//       return false;
//     }else{
//       this.localData.push(product);
//       console.log(this.localData);
//       localStorage.setItem('wishlist',JSON.stringify(this.localData));
//       this.updateNumber()
//       return true;
//     }
//   }

//   checkWishlist(uid){
//     let index = this.localData.findIndex(item => item.uid == uid);
//     if(index >= 0){
//       return true;
//     }
//     return false;
//   }
// }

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
          <p class="text-sale">Ulje ${item.discount}%</p>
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



async function getFillerData() {
  try {
    const response = await fetch('/fillerdata');
    
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();
    // console.log(data);
    return data;
    
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}

async function getFilterData(object = 'names') {
  try {
    const response = await fetch(`/products/${object}`);

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();
    // console.log(data);
    
    return data;
  } catch (error) {
    console.error('Error fetching products:', error);
  }
}

const paramsWeb = Object.fromEntries(
  new URLSearchParams(window.location.search)
);

console.log(paramsWeb);
let counter = 0


const url = new URL(window.location.origin + '/shop');
const params = new URLSearchParams({
  sort: "",
  page: '1',
  limit: '30',
});

const fetchProducts = async () => {
  console.log(Object.fromEntries(params));

  const res = await fetch(`/inventory?${params}`);
  const data = await res.json();
  // console.log(data);
  
  return data;
};






class Shop {

  constructor(){
    this.inventory = [];
    this.pagination = [];
    this.filterArr = [];
    this.filterCategories = [];

    this.fillerData;
    this.fillerOptions = {
      availability:[{
        id:true,
        type:'Ne Stock'
      },{
        id:false,
        type:'Out of Stock'
      }],
      discount:[{
        id:true,
        type:'Produkte me Ulje',
      }]
    }

    this.filtersParent = document.querySelector('.js-filters-selected');
    this.filtersMobileParent = document.querySelector('.js-filters-mobile-selected');

    this.filtersBody = document.querySelectorAll('.js-filters-body');

    this.sortButt = document.querySelectorAll('.js-sort-button');
    this.dropdown = document.querySelector('.dropdown');

    this.overlaySort = document.querySelectorAll('.js-sort-overlaybutton');
    this.overlaySortParent = document.querySelector('.js-sort-parent');
    this.overlayText = document.querySelector('.filter__sort-text');




    this.paginationParent = document.querySelector('.js-pagination-parent');
    this.shopParent = document.querySelector('.js-shop-parent');
    this.totalProducts = document.querySelector('.js-total-products');

    this.scrollDom = document.querySelector('.js-scroll-dom')
    
    
    this.lowPrice = document.querySelector('.low-price');
    this.highPrice = document.querySelector('.high-price');
    this.lowPriceOverlay = document.querySelector('.low-price-overlay');
    this.highPriceOverlay = document.querySelector('.high-price-overlay');
    this.behaviourSlider = document.getElementById('price-slider');

    noUiSlider.create(this.behaviourSlider, {
      start: [0, 10000],
      step: 10,
      behaviour: 'drag',
      connect: true,
      range: {
        min: 0,
        max: 10000
      }
    });

    this.behaviourSliderOverlay = document.getElementById('price-slider-overlay');
    noUiSlider.create(this.behaviourSliderOverlay, {
      start: [0, 10000],
      step: 10,
      behaviour: 'drag',
      connect: true,
      range: {
        min: 0,
        max: 10000
      }
    });
  }

  applyQueryFilters() {
    const query = new URLSearchParams(window.location.search);

    const filterKeys = [
      'categories',
      'materials',
      'colors',
      'genders',
      'sizes',
      'availability',
      'discount'
    ];

    filterKeys.forEach(type => {
      const value = query.get(type);

      if (!value) return;

      const ids = value.split(',');

      ids.forEach(id => {
        const element = document.querySelector(
          `[data-type="${type}"] [data-id="${id}"]`
        );

        if (element) {
          element.click();
        }

        const eleArr = document.querySelectorAll(`[data-type="${type}"] [data-id="${id}"]`)
        console.log(eleArr);

        eleArr.forEach(ele=>{
          ele.classList.add('checked')
        })
        
      });
    });

    // search
    const search = query.get('search');

    if (search) {
      this.filterArr.push({
        uid: 'search',
        type: 'search',
        value: search,
        head: search
      });
    }

    // sort
    const sort = query.get('sort');

    if (sort) {
      params.set('sort', sort);
      params.set('page',1)
      url.search = params.toString();
      // window.history.pushState({}, '', url);

      const sortElement = document.querySelector(
        `[data-sort="${sort}"]`
      );

      if (sortElement) {
        const text = sortElement.getAttribute('data-name');

        if (text) {
          this.overlayText.innerHTML = text;

          const dropdownText =
            this.dropdown.querySelector('.sortertext');

          dropdownText.innerHTML = text;
        }
      }
    }

    // price
    const minPrice = query.get('minPrice');
    const maxPrice = query.get('maxPrice');

    if (minPrice && maxPrice) {
      this.behaviourSlider.noUiSlider.set([
        minPrice,
        maxPrice
      ]);

      this.behaviourSliderOverlay.noUiSlider.set([
        minPrice,
        maxPrice
      ]);

      this.filterArr.push({
        uid: 'price',
        type: 'price',
        value: [minPrice, maxPrice],
        head: `Min: ${minPrice} - Max: ${maxPrice}`
      });
    }

    this.buildFilter();
  }

  eventlistener(){
    this.behaviourSlider.noUiSlider.on('update',(values, handle) => {
      this.lowPrice.innerText = `${values[0]} L`;
      this.highPrice.innerText = `${values[1]} L`;
    });
    this.behaviourSliderOverlay.noUiSlider.on('update',(values, handle) => {
      this.lowPriceOverlay.innerText = `${values[0]} L`;
      this.highPriceOverlay.innerText = `${values[1]} L`;
    });
    this.behaviourSlider.noUiSlider.on('end',(values, handle)=>{

      let found = this.filterArr.findIndex(x=>x.uid == 'price');
      if(found != -1){
        this.filterArr.splice(found,1);
      };

      let data = {
        uid:'price',
        type:'price',
        value:values,
        head:`Min: ${values[0]} - Max: ${values[1]}`,
      };

      this.filterArr.push(data);
      this.buildFilter();
    });
    this.behaviourSliderOverlay.noUiSlider.on('end',(values, handle)=>{

      let found = this.filterArr.findIndex(x=>x.uid == 'price');
      if(found != -1){
        this.filterArr.splice(found,1);
      };

      let data = {
        uid:'price',
        type:'price',
        value:values,
        head:`Min: ${values[0]} - Max: ${values[1]}`,
      };
      
      this.filterArr.push(data);
      this.buildFilter();
    });



    this.dropdown.addEventListener('click',(e)=>{
      this.dropdown.querySelector('.dropdown__body').classList.toggle('closed');
      let text = this.dropdown.querySelector('.sortertext');
      if(!e.target.hasAttribute('data-name')){
        return;
      }
      text.innerHTML = e.target?.getAttribute('data-name');
      this.sortButton(e.target.getAttribute('data-sort'))
    })
    this.overlaySort.forEach(sort=>{
      sort.addEventListener('click',(e)=>{
        if(!e.target.hasAttribute('data-name')){
          return;
        }
        this.overlayText.innerHTML = e.target.getAttribute('data-name');
        this.sortButton(e.target.getAttribute('data-sort'))
      })
    })
  }

  buildDropdowns(){
    let nameInputs = document.querySelectorAll('.js-name-input');
    nameInputs.forEach(nameinput=>{
      nameinput.addEventListener('keydown',(e)=>{
        if(e.key === 'Enter'){

          let found = this.filterArr.findIndex(x=>x.uid == 'search');
          if(found != -1){
            this.filterArr.splice(found,1);
          };

          let data = {
            uid:'search',
            type:'search',
            value:e.target.value,
            head:e.target.value,
          };
          this.filterArr.push(data);
          this.buildFilter();
          e.target.value = '';
        }
      })
    })



    let filterElements = document.querySelectorAll('.js-filter-element');
    filterElements.forEach(element=>{
      let dataType = element.getAttribute('data-type');
      let dataHead = element.getAttribute('data-head');
      switch (dataType) {
        case 'categories':
          this.fillerData.categories.forEach(categorie=>{
            let ele = document.createElement('div');
            ele.className = 'filter__checklist-wraper';
            ele.setAttribute('data-id',categorie.id);
            ele.setAttribute('data-uid',categorie.id+dataType);
            ele.innerHTML = ` 
              <div class="box"></div>
              <p class="textbox">${categorie.categorie}</p>
            `;


            ele.addEventListener('click',(e)=>{
              e.currentTarget.classList.add('checked');
              let uid = ele.getAttribute('data-uid');
              let found = this.filterArr.findIndex(x=>x.uid == uid);
              if(found != -1){
                e.currentTarget.classList.remove('checked');
                this.filterArr.splice(found,1);
                this.buildFilter();
                return;
              };
              let data = {
                uid:uid,
                type:dataType,
                value:categorie.id,
                head:categorie.categorie,
                ele:ele,
              };
              this.filterArr.push(data);
              this.buildFilter();
            })
            
            element.append(ele);
            
          })
          break;
        case 'materials':
          this.fillerData.materials.forEach(categorie=>{
            let ele = document.createElement('div');
            ele.className = 'filter__checklist-wraper';
            ele.setAttribute('data-id',categorie.id);
            ele.setAttribute('data-uid',categorie.id+dataType);
            ele.innerHTML = ` 
              <div class="box"></div>
              <p class="textbox">${categorie.material}</p>
            `;


            ele.addEventListener('click',(e)=>{
              e.currentTarget.classList.add('checked');
              let uid = ele.getAttribute('data-uid');
              let found = this.filterArr.findIndex(x=>x.uid == uid);
              if(found != -1){
                e.currentTarget.classList.remove('checked');
                this.filterArr.splice(found,1);
                this.buildFilter();
                return;
              };
              let data = {
                uid:uid,
                type:dataType,
                value:categorie.id,
                head:categorie.material,
                ele:ele,
              };
              this.filterArr.push(data);
              this.buildFilter();
            })

            element.append(ele);

          })
          break;
        case 'colors':
          this.fillerData.colors.forEach(categorie=>{
            let ele = document.createElement('div');
            ele.className = 'filter__checklist-wraper';
            ele.setAttribute('data-id',categorie.id);
            ele.setAttribute('data-uid',categorie.id+dataType);
            ele.innerHTML = ` 
              <div class="box"></div>
              <p class="textbox">${categorie.color}</p>
            `;


            ele.addEventListener('click',(e)=>{
              e.currentTarget.classList.add('checked');
              let uid = ele.getAttribute('data-uid');
              let found = this.filterArr.findIndex(x=>x.uid == uid);
              if(found != -1){
                e.currentTarget.classList.remove('checked');
                this.filterArr.splice(found,1);
                this.buildFilter();
                return;
              };
              let data = {
                uid:uid,
                type:dataType,
                value:categorie.id,
                head:categorie.color,
                ele:ele,
              };
              this.filterArr.push(data);
              this.buildFilter();
            })

            element.append(ele);

          })
          break;
        case 'genders':
          this.fillerData.genders.forEach(categorie=>{
            let ele = document.createElement('div');
            ele.className = 'filter__checklist-wraper';
            ele.setAttribute('data-id',categorie.id);
            ele.setAttribute('data-uid',categorie.id+dataType);
            ele.innerHTML = ` 
              <div class="box"></div>
              <p class="textbox">${categorie.gender}</p>
            `;


            ele.addEventListener('click',(e)=>{
              e.currentTarget.classList.add('checked');
              let uid = ele.getAttribute('data-uid');
              let found = this.filterArr.findIndex(x=>x.uid == uid);
              if(found != -1){
                e.currentTarget.classList.remove('checked');
                this.filterArr.splice(found,1);
                this.buildFilter();
                return;
              };
              let data = {
                uid:uid,
                type:dataType,
                value:categorie.id,
                head:categorie.gender,
                ele:ele,
              };
              this.filterArr.push(data);
              this.buildFilter();
            })

            element.append(ele);

          })
          break;

        case 'sizes':
          this.fillerData.sizes.forEach(categorie=>{
            let ele = document.createElement('div');
            ele.className = 'filter__buttons-wraper';
            ele.setAttribute('data-id',categorie.id);
            ele.setAttribute('data-uid',categorie.id+dataType);
            ele.innerHTML = ` 
              <span class="number">${categorie.size}</span>
            `;


            ele.addEventListener('click',(e)=>{
              e.currentTarget.classList.add('checked');
              let uid = ele.getAttribute('data-uid');
              let found = this.filterArr.findIndex(x=>x.uid == uid);
              if(found != -1){
                e.currentTarget.classList.remove('checked');
                this.filterArr.splice(found,1);
                this.buildFilter();
                return;
              };
              let data = {
                uid:uid,
                type:dataType,
                value:categorie.id,
                head:categorie.size,
                ele:ele,
              };
              this.filterArr.push(data);
              this.buildFilter();
            })

            element.append(ele);

          })
          break;

        case 'availability':
          this.fillerOptions.availability.forEach(categorie=>{
            let ele = document.createElement('div');
            ele.className = 'filter__checklist-wraper';
            ele.setAttribute('data-id',categorie.id);
            ele.setAttribute('data-uid',categorie.id+dataType);
            ele.innerHTML = ` 
              <div class="box"></div>
              <p class="textbox">${categorie.type}</p>
            `;


            ele.addEventListener('click',(e)=>{
              e.currentTarget.classList.add('checked');
              let uid = ele.getAttribute('data-uid');
              let found = this.filterArr.findIndex(x=>x.uid == uid);
              if(found != -1){
                e.currentTarget.classList.remove('checked');
                this.filterArr.splice(found,1);
                this.buildFilter();
                return;
              };
              let data = {
                uid:uid,
                type:dataType,
                value:categorie.id,
                head:categorie.type,
                ele:ele,
              };
              this.filterArr.push(data);
              this.buildFilter();
            })

            element.append(ele);

          })
          break;

        case 'discount':
          this.fillerOptions.discount.forEach(categorie=>{
            let ele = document.createElement('div');
            ele.className = 'filter__checklist-wraper';
            ele.setAttribute('data-id',categorie.id);
            ele.setAttribute('data-uid',categorie.id+dataType);
            ele.innerHTML = ` 
              <div class="box"></div>
              <p class="textbox">${categorie.type}</p>
            `;

            ele.addEventListener('click',(e)=>{
              e.currentTarget.classList.add('checked');
              let uid = ele.getAttribute('data-uid');
              let found = this.filterArr.findIndex(x=>x.uid == uid);
              if(found != -1){
                e.currentTarget.classList.remove('checked');
                this.filterArr.splice(found,1);
                this.buildFilter();
                return;
              };
              let data = {
                uid:uid,
                type:dataType,
                value:categorie.id,
                head:categorie.type,
                ele:ele,
              };
              this.filterArr.push(data);
              this.buildFilter();
            })

            element.append(ele);

          })
          break;

        default:
          break;
      }
      

      // element.addEventListener('click',(e)=>{

      // })
    })


    
  }

  async sortButton(value){
    params.set('sort',value);
    params.set('page',1);
    url.search = params.toString();
    // window.history.pushState({}, '', url);
    await this.getProducts();
    // this.inventory = data.data;
    // this.pagination = data.pagination;


    // console.log(this.inventory);
  }

  buildFilter(){
    this.filtersParent.innerHTML=`
      <div class="filter__selected-filters-remove">
        <p class="text">Clear all</p>
      </div>
    `;
    this.filtersMobileParent.innerHTML = `
    <div class="filter-msg__child clear js-clearMsg-button">
      <p class="text">clear all</p>
    </div>
    `
    if(screenWidth >= 768){

      let remove = document.querySelector('.filter__selected-filters-remove');
      if(this.filterArr.length == 0){
        remove.classList.remove('open');
      }else{
        remove.classList.add('open');
      }
      console.log(this.filterArr);
      
      remove.addEventListener('click',(e)=>{
        this.filtersParent.innerHTML = ``;
        // this.filterArr.forEach(ele=>{
        //   ele.ele?.classList.remove('checked');
        // })
        document.querySelectorAll('.checked').forEach(el => el.classList.remove('checked'));
        this.filterArr = [];
        this.buildParams();
        this.getProducts();
      })

      this.filterArr.forEach((filter,index)=>{
        let ele = document.createElement('div');
        ele.className = "filter__selected-filters-wraper";
        ele.innerHTML = `
          <p class="text">${filter.head}</p>
          <button class="remove">&times;</button>
        `;
        let removeButton = ele.querySelector('.remove');
        removeButton.addEventListener('click',(e)=>{

          // this.filterArr.splice(index,1);
          // filter.ele?.classList.remove('checked');

          this.filterArr.splice(index, 1);
          // document.querySelector(`[data-uid="${filter.uid}"]`)?.classList.remove('checked');
          document.querySelectorAll(`[data-uid="${filter.uid}"]`).forEach(el => el.classList.remove('checked'));
          
          this.buildFilter();
        });

        this.filtersParent.insertBefore(ele,remove);

      })
      this.buildParams();
      this.getProducts();
    }else{
      
      let remove = document.querySelector('.js-clearMsg-button');
      if(this.filterArr.length == 0){
        remove.classList.remove('open');
      }else{
        remove.classList.add('open');
      }
      remove.addEventListener('click',(e)=>{
       this.filtersMobileParent.innerHTML = ``;
        this.filterArr.forEach(ele=>{
          ele.ele?.classList.remove('checked');
        })
        this.filterArr = [];
        this.buildParams();
        this.getProducts()
      })

      this.filterArr.forEach((filter,index)=>{
        let ele = document.createElement('div');
        ele.className = "filter-msg__child";
        ele.innerHTML = `
          <p class="text">${filter.head}</p>
          <button class="remove">&times;</button>
        `;
        let removeButton = ele.querySelector('.remove');
        removeButton.addEventListener('click',(e)=>{

          this.filterArr.splice(index,1);
          filter.ele?.classList.remove('checked');
          
          this.buildFilter();
        });

        this.filtersMobileParent.insertBefore(ele,remove);

      })
      this.buildParams();
      this.getProducts();
    }
  }

  buildParams(){
    const excludedKeys = ["limit", "page", "sort"];

    for (const key of params.keys()) {
      if (!excludedKeys.includes(key)) {
        params.delete(key);
      }
    }
    const grouped = this.filterArr.reduce((acc, item) => {
      if (!acc[item.type]) {
        acc[item.type] = [];
      }
      acc[item.type].push(item.value);
      return acc;
    }, {});
    // console.log(grouped);
    
    Object.entries(grouped).forEach(([key, values]) => {
      if (key === 'price') {
        params.set('minPrice', values[0][0]);
        params.set('maxPrice', values[0][1]);
        return;
      }

      params.set(key, values.join(','));
    });

    Object.entries(grouped).forEach(([key, values]) => {
      if (!excludedKeys.includes(key) && values.length) {
        params.set(key, values.join(","));
      }
    });
    params.set('page',1);
    url.search = params.toString();

    // window.history.pushState({}, '', url);
  }

  async getProducts(bool = true){
    let data = await fetchProducts();

    console.log(data);
    

    this.inventory = data.data;
    this.pagination = data.pagination;

    console.log(this.inventory,this.pagination);
    this.totalProducts.innerHTML =`(<span>${await this.pagination.total}</span>) produkte`
    
    // if(!bool)return
    this.buildShop()
  }


  buildShop(){
    this.shopParent.innerHTML = '';
    this.inventory.forEach(item=>{
      const ele = document.createElement('a');
      ele.className = 'card';
      ele.href = `/product/${item.product_id}/${item.inventory_id}`;

      let uid = `${item.product_id}${item.inventory_id}`;
      let result = wishlist.checkWishlist(uid);
      
      const price = parseFloat(item.price);
      const discountPercent = parseFloat(item.discount);

      const discountedPrice = Math.round(price - (price * discountPercent / 100));

      const optimizedImg = item.img1.replace(
        "/upload/",
        "/upload/f_auto,q_auto,w_300/"
      );
      ele.innerHTML = `
        <div class="card__image-parent">
        <div class="card__image-child">
          <img class="image" src="${optimizedImg}" alt="${item.name}" loading="lazy" >
        </div>
        <div class="card__wishlist ${result?'clicked':''}" data-wishlist="${item.inventory_id}">
          <svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15.0001 26.4646L14.6251 26.3021C8.73757 23.6896 2.47507 18.5646 2.50007 11.9896C2.51257 8.11461 4.66257 5.00211 8.10007 3.90211C10.7376 3.05211 13.1501 3.68961 15.0001 5.70211C16.8501 3.68961 19.2626 3.05211 21.9001 3.90211C25.3376 5.01461 27.4876 8.11461 27.5001 12.0021C27.5376 18.5646 21.2626 23.6896 15.3751 26.3021L15.0001 26.4646ZM10.3126 5.40211C9.78757 5.40211 9.25007 5.48961 8.67507 5.67711C5.51257 6.68961 4.37507 9.61461 4.37507 12.0021C4.35007 17.5271 10.0001 22.0896 15.0001 24.4021C20.0001 22.0896 25.6501 17.5271 25.6251 12.0021C25.6251 9.61461 24.4751 6.70211 21.3251 5.67711C19.0876 4.95211 17.2251 5.65211 15.7751 7.72711L15.0001 8.82711L14.2251 7.72711C13.1501 6.17711 11.8376 5.38961 10.3126 5.38961V5.40211Z" fill="#7A3030"/>
          </svg>
        </div>
        <a href="/product/${item.product_id}/${item.inventory_id}" class="card__cart-button">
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
            variant_id:item.inventory_id,
            uid:`${item.product_id}${item.inventory_id}`,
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

      this.shopParent.appendChild(ele);
    })

    this.buildPagination();
  }

  buildPagination(){
    this.paginationParent.innerHTML = ``;

    let leftPagination = document.createElement('div');
    leftPagination.className = `button direction selected ${this.pagination.hasPrevPage?'':'none'}`;
    leftPagination.innerHTML = `<svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M20.7012 6.24965L11.9512 14.9997L20.7012 23.7497L19.3753 25.0755L9.29952 14.9997L19.3753 4.92383L20.7012 6.24965Z" fill="white"/>
    </svg>`;

    leftPagination.addEventListener('click',(e)=>{
      params.set('page', `${this.pagination.page-1}`);
      this.scrollDom.scrollIntoView({
        behavior: "smooth",
        block: "start"
      }) 
      // const url = new URL(window.location.href);
      // url.searchParams.set('page', this.pagination.page-1);
      url.search = params.toString();
      window.history.pushState({}, '', url);
      this.getProducts(false);

      setTimeout(() => {
        this.buildShop();
        this.buildPagination();
      }, 400);
    })

    this.paginationParent.appendChild(leftPagination);

    let rightPagination = document.createElement('div');
    rightPagination.className = `button direction selected ${this.pagination.hasNextPage?'':'none'}`;
    rightPagination.innerHTML = `<svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M9.29883 23.7503L18.0488 15.0003L9.29883 6.25035L10.6247 4.92452L20.7005 15.0003L10.6247 25.0762L9.29883 23.7503Z" fill="white"/>
    </svg>`;

    rightPagination.addEventListener('click',(e)=>{
      params.set('page', `${this.pagination.page+1}`);
      this.scrollDom.scrollIntoView({
        behavior: "smooth",
        block: "start"
      })
      // const url = new URL(window.location.href);
      // url.searchParams.set('page', this.pagination.page+1);
      url.search = params.toString();
      window.history.pushState({}, '', url);
      this.getProducts(false);

      setTimeout(() => {
        this.buildShop();
        this.buildPagination();
      }, 400);
    })

    for (let i = this.pagination.page-2; i < this.pagination.page+2; i++) {
      if(i <= 0){
        continue;
      }
      if(i > this.pagination.totalPages){
        break;
      }
      let page = document.createElement('div');
      page.className = `button ${this.pagination.page==i?'selected':''}`;
      page.innerHTML = `<span class="text">${i}</span>`;

      page.addEventListener('click',(e)=>{
        if(i != Number(params.get('page'))){
          params.set('page', `${i}`);

          // const url = new URL(window.location.href);
          // url.searchParams.set('page', i);
          url.search = params.toString();
          window.history.pushState({}, '', url);
          this.getProducts(false);

          setTimeout(() => {
            this.buildShop();
            this.buildPagination();
          }, 400);
        }
        this.scrollDom.scrollIntoView({
          behavior: "smooth",
          block: "start"
        })
        
      })

      this.paginationParent.appendChild(page);
    }
    this.paginationParent.appendChild(rightPagination);

  }
}

const shop = new Shop();
shop.eventlistener();


async function getAuthUser () {
  const res = await fetch('/user');
  const data = await res.json();
  if(data.success){
    console.log(data.username);
    document.querySelector('.js-coyright-text').innerHTML = data.username;
  }else{
    console.log(data.message);
  }
}


(async () => {
  const hasQuery = window.location.search.length > 1;

  await wishlist.getData();
  await wishlist.fetchData();
  // wishlist.validateLocalStorage();

  await cart.getData();
  await cart.mergeData();
  cart.updateCart();
  cart.eventListener();
  cart.validateLocalStorage();
  
  shop.fillerData = await getFillerData();
  await getFilterData();

  shop.buildDropdowns();

  if(hasQuery){
    await shop.applyQueryFilters();
    await shop.getProducts();
    console.log('has query');
    
  }else{
    await shop.getProducts();
    console.log('does not have query');
  }

  
  // await fetchProducts();
  
  

  getAuthUser();
})();













// window.addEventListener('pageshow', (event) => {
//   if (event.persisted) {
//     window.location.reload();
//   }
// });







const filterMenus = document.querySelectorAll('.filter__menu');

filterMenus.forEach(filter=>{
  filter.addEventListener('click',(e)=>{

    if(e.target.classList.contains("filter__top-container")){
      // filter.classList.toggle('closed');

      filterMenus.forEach(menu => {
        if (menu !== filter) {
          menu.classList.add('closed');
        }
      });

      filter.classList.toggle('closed');
    }else{
      return;
    }
  })
})

const filerButt = document.querySelector('.sort-filter__button-wraper');
const overlaySort = document.querySelector('.overlay__filter-sort');
const removeFilter = document.querySelector('#remove-filter-butt');

removeFilter.addEventListener("click",(e)=>{
  overlaySort.classList.toggle('open');
})

filerButt.addEventListener("click",(e)=>{
  overlaySort.classList.toggle('open');
})







