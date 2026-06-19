const navbar = document.querySelector('.navBar');
const navbarDesktop = navbar.querySelector('.navBar--desktop');
const sliderSection = document.querySelector('#slider-section');
const sliderDom = document.querySelector('#slider');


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
observer.observe(sliderSection);
observer.observe(sliderDom);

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





const sliderSlide = new Splide('#slider-slide',{
  arrows: false,
  pagination: false,
  flickMaxPages: 1,
  drag: 'free',
  snap: false,
  flickPower: 200,
  autoWidth: true,
  gap: '12px',
});


sliderSlide.mount();




var splide = new Splide( '.product__imgFade', {
  type  : 'fade',
  rewind: true,
} );

splide.mount();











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
    // console.log(this.localData,this.data);
    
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
            <div class="buttons-wraper">
              <button class="butt" data-subtract="subtract">-</button>
              <button class="num">${item.amount}</button>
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












let url = window.location.pathname;
const segments = url.split("/");
const product_id_URL = segments[2];
const variant_id_URL = segments[3];


class Product {
  constructor(){
    this.productData = {};
    this.variantsData = [];

    this.currentVariant = {};
    this.currentSize;

    this.variants = []; //for updating the class of all elements
    this.sizes = []; //for updating the class of all elements

    this.stock = 0;
    this.amount = 1;


    this.idText = document.querySelector('.js-id-text');
    this.productText = document.querySelector('.js-product-text');
    this.stockTotalText = document.querySelector('.js-totalstock-text');
    this.genderText = document.querySelector('.js-gender-text');
    this.priceText = document.querySelector('.js-price-text');
    this.priceOriginalText = document.querySelector('.js-priceoriginal-text');
    this.discountText = document.querySelector('.js-discount-text');
    this.descriptionText = document.querySelector('.js-description-text');
    this.materialText = document.querySelector('.js-material-text');
    this.genderText = document.querySelector('.js-gender-text');
    this.variantText = document.querySelector('.js-variant-text');
    this.variantStock = document.querySelector('.js-variant-stock');
    this.stockText = document.querySelector('.js-stock-text');
    this.stockStock = document.querySelector('.js-stock-stock');


    this.variantsParent = document.querySelector(".js-variants-parent");
    this.sizesParent = document.querySelector('.js-sizes-parent');

    this.images = document.querySelectorAll('.js-image-link');

    this.amountButtons = document.querySelector('.js-amount-buttons');
    this.submitButton = document.querySelector('.js-submit-button');
    this.wishlistButton = document.querySelector('.js-wishlist-button');

    this.addAmount = document.querySelector('.js-add-amount');
    this.removeAmount = document.querySelector('.js-remove-amount');
    this.amountText = document.querySelector('.js-amount-text');

    this.skuText = document.querySelector('.js-sku-text');

    this.productLink = document.querySelector('.js-product-link');

  }

  updateInitialInfo(){
    const price = parseFloat(this.productData.price);
    const discountPercent = parseFloat(this.productData.discount);

    const discountedPrice = Math.round(price - (price * discountPercent / 100));
    
    this.idText.innerHTML = `Id: prd_${this.productData.id}`;
    this.productText.innerHTML = `${this.productData.name}`;
    this.stockTotalText.innerHTML = `(${this.productData.total_stock}) in stock`;
    this.genderText.innerHTML = `${this.productData.categorie} per ${this.productData.gender}`;
    this.priceText.innerHTML = `${discountedPrice.toFixed(2)} Lek`;
    if(this.productData.discount > 0){
      this.priceOriginalText.innerHTML = `${price.toFixed(2)} Lek`;
      this.discountText.innerHTML = `${this.productData.discount}<span>%</span> Ulje`;
    }
    this.descriptionText.innerHTML = `${this.productData.description}`;
    this.productLink.innerHTML = `Produkt_${this.productData.name}`;
    switch (this.productData.material_id) {
      case "1":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material lekure cilesore, te dizajnuara per rehati dhe qendrueshmeri. Ofron pamje elegante, pershtatje te rehatshme dhe rezistence per perdorim te perditshem.
        `;
        break;
      case "2":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material sintetik modern, me pamje terheqese dhe ndertim praktik. Materiali ofron fleksibilitet, mirembajtje te lehte dhe pershtatet per perdorim ne situata te ndryshme.
        `;
        break;
      case "3":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material rrjete, e krijuar per qarkullim me te mire te ajrit dhe ndjesi te lehte ne kembe. Dizajni ndihmon ne rehati gjate perdorimit dhe pershtatet per aktivitete te perditshme.
        `;
        break;
      case "4":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material gome, e ndertuar per fleksibilitet dhe rezistence te larte. Ofron kapje te mire dhe qendrueshmeri per perdorim ne kushte dhe siperfaqe te ndryshme.
        `;
        break;
      case "5":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material tekstil, e dizajnuar per ndjesi te bute dhe rehati gjate perdorimit. Materiali eshte i lehte, praktik dhe pershtatet mire me stilin e perditshem.
        `;
        break;
      case "6":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material leshi, e krijuar per ngrohtesi dhe rehati maksimale. Materiali ofron ndjesi te bute dhe pershtatet shume mire per perdorim ne dite me temperatura me te uleta.
        `;
        break;
      case "7":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material kadife, me pamje elegante dhe prekje te bute. Materiali sjell stil unik dhe ndjesi komode, duke e bere te pershtatshme per raste te ndryshme.
        `;
        break;
      case "8":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material shkume, e projektuar per rehati dhe amortizim me te mire gjate levizjes. Materiali eshte i lehte dhe ndihmon ne uljen e presionit gjate perdorimit.
        `;
        break;
      case "9":
        this.materialText.innerHTML = `
        <span>• Materiali:</span>
         Kepuce me material pelhure, e krijuar per rehati dhe perdorim praktik ne perditshmeri. Materiali eshte i lehte, i rehatshem dhe pershtatet lehtesisht me stile te ndryshme.
        `;
        break;
      default:
        break;
    }
    
  }

  buildProduct () {
    if(this.amount > this.stock){
      this.amount = this.stock;
    }else if(this.amount == 0 && this.stock > 0){
      this.amount = 1;
    }
    this.amountText.innerHTML = this.amount;
  }

  buildVariants () {
    this.variantsData.forEach((variant,index)=>{
      let child = document.createElement('div');
      child.className = 'child';
      const optimizedImg = variant.images[0].url.replace(
        "/upload/",
        "/upload/f_auto,q_auto,w_100/"
      );
      child.innerHTML = `
        <img class="img" src="${optimizedImg}" alt="">
      `;
      
      child.addEventListener('click', async (e)=>{
        this.currentVariant = variant;
        this.variants.forEach(ele=>{
          ele.classList?.remove('selected');
        })
        child.classList.add('selected');


        this.images.forEach((image,index)=>{
          image.src = this.currentVariant.images[index].url;
        })

        setTimeout(() => {
          splide.go(0);
        }, 250);


        let uid = `${this.productData.id}${this.currentVariant.variant_id}`;
        
        let result = wishlist.checkWishlist(uid);
        console.log(result);
        if(result){
          this.wishlistButton.classList.add('clicked');
        }else{
          this.wishlistButton.classList.remove('clicked');
        }



        
        if(!this.currentSize){
          let sizeIndex;
          let i = 0;
          while(i < variant.sizes.length){
            if(variant.sizes[i].stock != 0){
              sizeIndex = i;
              break;
            }
            i++;
          }
          if(sizeIndex){
            this.currentSize = sizeIndex;
          }else{
            this.currentSize = 0;
          }
        }else if(this.currentVariant.sizes[this.currentSize].stock == 0){
          let sizeIndex;
          let i = 0;
          while(i < variant.sizes.length){
            if(variant.sizes[i].stock != 0){
              sizeIndex = i;
              break;
            }
            i++;
          }
          if(sizeIndex){
            this.currentSize = sizeIndex;
          }else{
            this.currentSize = 0;
          }
        }
        this.sizes = [];
        this.buildSizes();
        this.updateInformation();
      })

      this.variants.push(child);
      this.variantsParent.appendChild(child);

      if(variant.variant_id == variant_id_URL){
        child.click();
      }
    })
  }

  buildSizes () {
    this.sizesParent.innerHTML = '';
    
    this.currentVariant.sizes.forEach((size,index)=>{
      let child = document.createElement('div');
      child.className = 'child';
      child.innerHTML = `
        <p class="text">${size.size}</p>
      `;
      if(size.stock == 0){
        child.classList.add('out');
      }

      child.addEventListener('click',(e)=>{
        this.currentSize = index;
        this.sizes.forEach(ele=>{
          ele.classList?.remove('selected');
        })
        child.classList.add('selected');

        this.updateInformation();
      })

      this.sizes.push(child);
      this.sizesParent.appendChild(child);
      
      if(index == this.currentSize){
        child.click();
      }
    })
  }

  updateInformation(){
    this.variantText.innerHTML = `Modeli : ${this.currentVariant.color}`;
    let totalStock = this.currentVariant.sizes.reduce((sum,item)=>{
      return sum + Number(item.stock);
    }, 0)

    this.variantStock.innerHTML = `(${totalStock}) in stock`;
    this.stockText.innerHTML = `Masa : ${this.currentVariant.sizes[this.currentSize].size}`;

    this.stock = this.currentVariant?.sizes?.[this.currentSize]?.stock;
    this.stockStock.innerHTML = this.stock === 0? 'Out of stock': `(${this.stock}) in stock`;

    if(this.amount > this.stock){
      this.amount = this.stock;
    }else if(this.amount == 0 && this.stock > 0){
      this.amount = 1;
    }
    this.amountText.innerHTML = this.amount;

    let uid = `${this.productData.id}${this.currentVariant.variant_id}${this.currentVariant.sizes[this.currentSize].size_id}`;
    this.skuText.innerHTML = `Brand:BS Shoes Sku:${uid}`;

    this.checkAmount();
  }

  eventListener(){
    this.addAmount.addEventListener('click',(e)=>{
      if(this.amount >= this.stock){
        return
      }
      this.amount++;
      this.amountText.innerHTML = this.amount;
    })
    this.removeAmount.addEventListener('click',(e)=>{
      if(this.amount == 1){
        return
      }
      this.amount--;
      this.amountText.innerHTML = this.amount;
    })
    this.submitButton.addEventListener('click',(e)=>{
      let product = {
        product_id:this.productData.id,
        variant_id:this.currentVariant.variant_id,
        size_id:this.currentVariant.sizes[this.currentSize].size_id,
        amount:this.amount,
        uid:`${this.productData.id}${this.currentVariant.variant_id}${this.currentVariant.sizes[this.currentSize].size_id}`,
      };

      let response = cart.addProduct(product,this.stock);

      if(response){
        //remove loading
      }
    })
    this.wishlistButton.addEventListener('click',async (e)=>{
      let product = {
        product_id:this.productData.id,
        variant_id:this.currentVariant.variant_id,
        uid:`${this.productData.id}${this.currentVariant.variant_id}`,
      };

      let result = wishlist.addWishlist(product);
      
      console.log(result);

      if(result){
        this.wishlistButton.classList.add('clicked');
      }else{
        this.wishlistButton.classList.remove('clicked');
      }
    })
  }

  checkAmount () {
    if(!this.stock){
      this.amountButtons.classList.add('out');
      this.submitButton.classList.add('out');
    }else{
      this.amountButtons.classList.remove('out');
      this.submitButton.classList.remove('out');
    }
  }

  async getFullProduct(id){
    const response = await fetch(`/products/${id}/full`);
    const data = await response.json();
    this.productData = data.data.product;
    this.variantsData = data.data.variants;

    console.log(this.productData,this.variantsData);
  }
}

const product = new Product();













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












// window.addEventListener('pageshow', (event) => {
//   if (event.persisted) {
//     window.location.reload();
//   }
// });





async function getFullProduct (id = '2') {
  const response = await fetch(`/products/${id}/full`);
  const data = await response.json();

  return data;
}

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
  await wishlist.getData();
  await wishlist.fetchData();

  // this.productData = {};

  await cart.getData();
  await cart.mergeData();
  cart.updateCart();
  cart.eventListener();
  cart.validateLocalStorage();
  
  
  await product.getFullProduct(product_id_URL);
  product.updateInitialInfo();
  product.buildVariants();
  product.buildSizes();
  product.eventListener();

  slider.sliderData =  await slider.getRecomendetData(product.productData.id,product.productData.gender_id,product.productData.categorie_id,product.productData.material_id);
  slider.buildSlider();

  getAuthUser ();
})();
