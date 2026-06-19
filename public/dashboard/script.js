
const dropArea = document.querySelector('.drop-value');
const fileInput = document.querySelector('.drop-input');
const dropButt = document.querySelector('.drop-butt');

const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];

// Open file picker on click
dropArea.addEventListener('click', (e) => {
  if(e.target != dropButt){
    fileInput.click();
  }else{
    return;
  }
});






const paramsURL = new URLSearchParams();


class Table {
  constructor(){
    this.products = [];
    this.totalProducts = 0;
    this.row_height = 36;
    this.overscan = 2;
    this.rowArr = [];
    this.visibleRowCount = Math.ceil(window.innerHeight / this.row_height);
    this.pool_size = this.visibleRowCount + this.overscan * 2;
    this.selectedRows = new Set();

    this.tableParent = document.querySelector('.js-table-parent');

    this.addButton = document.querySelector('.js-add-button');
    this.productOverlay = document.querySelector('.js-product-overlay');
    this.overlay = document.querySelector('.overlay');

    this.filterButton = document.querySelector('.js-filter-button');
    this.filterDrop = document.querySelector('.js-filter-drop');
    this.filterNotification = document.querySelector('.js-filter-notification');
    this.filterCounter = 0;
    this.filtersParent = document.querySelector('.js-filters-parent');
    this.filterData;
    this.filters = [];

    this.deleteButton = document.querySelector('.js-delete-button');

    this.fillerData = [];
  }

  initTable () {
    this.tableParent.innerHTML = '';

    for(let i = 0; i<this.pool_size; i++){
      const row = document.createElement('div');
      row.className = 'row';

      this.tableParent.appendChild(row);
      this.rowArr.push(row);

      row.addEventListener('click',(e)=>{
        const id = Number(row.dataset.id);
        
        if(!e.target.hasAttribute('data-select')){
          overlay.openOverlayData(this.productOverlay,this.overlay,getFullProduct(id))
          return;
        }

        if (this.selectedRows.has(id)) {
          this.selectedRows.delete(id);
        } else {
          this.selectedRows.add(id);
        }
        

        if(this.selectedRows.size > 0){
          this.deleteButton.classList.add('open');
        }else{
          this.deleteButton.classList.remove('open');
        }

        this.updateRows(row,id);
      })
    }

    this.tableParent.style.height = `${this.totalProducts * this.row_height}px`;
  }

  updateRows (row, id) {
    if (this.selectedRows.has(id)) {
      row.classList.add("selected");
    } else {
      row.classList.remove("selected");
    }
  }

  eventListeners(){
    let ticking = false;

    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          this.buildTable();
          ticking = false;
        });

        ticking = true;
      }
    });

    this.buildTable();

    this.filterButton.addEventListener('click',async(e)=>{
      this.filterDrop.classList.toggle('open');

      if(e.target.hasAttribute('data-value')){
        this.filterCounter++;

        this.filterData = await getFilterData(e.target.getAttribute('data-value'));
        
        this.createFilters(e.target.getAttribute('data-value'),this.filterData);
        
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
      }else{
        return;
      }

    })

    this.addButton.addEventListener('click', async (e)=>{
      overlay.openOverlay(this.productOverlay,this.overlay);
    });
    this.overlay.addEventListener('click',(e)=>{
      overlay.closeOverlay(this.productOverlay,this.overlay);
    });

    this.deleteButton.addEventListener('click', async (e)=>{
      const ids = Array.from(this.selectedRows);

      let response = await fetch("/products", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ids: ids
        })
      });

      let data = await response.json();

      if(data.success){
        this.selectedRows.clear();
        this.deleteButton.classList.remove('open');
        await this.getData();
        this.buildTable();
      }
    })
  }

  async buildTable(filteredData){
    let scrollTop = window.pageYOffset;
    let tableTop = this.tableParent.offsetTop;

    let startIndex = Math.floor((scrollTop - tableTop) / this.row_height) - this.overscan;
    startIndex = Math.max(0, startIndex);

    for (let i = 0; i < this.pool_size; i++) {
      const dataIndex = startIndex + i;

      const row = this.rowArr[i];

      if (dataIndex >= this.totalProducts) {
        row.style.display = "none";
        delete row.dataset.id;
        continue;
      }

      row.style.display = "flex";
      row.dataset.id = this.products[dataIndex].id;

      row.style.transform = `translateY(${dataIndex * this.row_height}px)`;

      this.updateRows(row,Number(this.products[dataIndex].id));

      row.innerHTML = `
          <div class="select" data-select="true"></div>
          <div class="column" id="c-name">
            <span class="value">${this.products[dataIndex].name}</span>
          </div>
          <div class="column" id="c-category">
            <span class="bg-value">${this.fillerData.categories.find(item => item.id == this.products[dataIndex].categorie_id).categorie}</span>
          </div>
          <div class="column" id="c-material">
            <span class="bg-value">${this.fillerData.materials.find(item => item.id == this.products[dataIndex].material_id).material}</span>
          </div>
          <div class="column" id="c-gender">
            <span class="bg-value">${this.fillerData.genders.find(item => item.id == this.products[dataIndex].gender_id).gender}</span>
          </div>
          <div class="column" id="c-stock">
            <span class="bg-value">${this.products[dataIndex].total_stock}</span>
          </div>
          <div class="column" id="c-price">
            <span class="value">${this.products[dataIndex].price}L</span>
          </div>
          <div class="column" id="c-discount">
            <span class="bg-value">${this.products[dataIndex].discount}%</span>
          </div>
          <div class="column" id="c-variations">
            <span class="bg-value">${this.products[dataIndex].total_variants}</span>
          </div>
          <div class="column" id="c-date">
            <span class="value">${new Date(this.products[dataIndex].created_at).toLocaleDateString("en-GB")}</span>
          </div>
          <div class="column" id="c-shop">
            <div class="${this.products[dataIndex].inshop ? 'checkbox-wraper checked': 'checkbox-wraper'}">
              <span class="checkbox-name">${this.products[dataIndex].inshop ? 'Yes': 'No'}</span>
              <div class="checkbox"></div>
            </div>
          </div>
        `
      ;
    }
  }

  createFilters(type,data){
    switch (type) {
      case 'name':
        this.createFilter('Emri',data.names,this.filtersParent,type,this.fillerData,data);
        break;
      case 'categorie':
        let categories = [];
        fillerData.categories.forEach(ele => {
          categories.push(ele.categorie);
        });
        this.createFilter('Kategori',categories,this.filtersParent,type,this.fillerData,data);
        break;
      case 'material':
        let materials = [];
        fillerData.materials.forEach(ele => {
          materials.push(ele.material);
        });
        this.createFilter('Materiali',materials,this.filtersParent,type,this.fillerData,data);
        break;
      case 'gender':
        let genders = [];
        fillerData.genders.forEach(ele => {
          genders.push(ele.gender);
        });
        this.createFilter('Gjinia',genders,this.filtersParent,type,this.fillerData,data);
        break;
      case 'stock':
        this.createFilter('Stok',data.stocks,this.filtersParent,type,this.fillerData,data);
        break;
      case 'price':
        this.createFilter('Cmimi',data.prices,this.filtersParent,type,this.fillerData,data);
        break;
      case 'discount':
        this.createFilter('Ulje',data.discounts,this.filtersParent,type,this.fillerData,data);
        break;
      case 'variation':
        this.createFilter('Lloji',data.variations,this.filtersParent,type,this.fillerData,data);
        break;
      case 'date':
        const uniqueDates = [
          ...new Set(
            data.date_created.map(dateStr => {
              const d = new Date(dateStr);
              const day = String(d.getDate()).padStart(2, '0');
              const month = String(d.getMonth() + 1).padStart(2, '0');
              const year = d.getFullYear();
              return `${day}/${month}/${year}`;
            })
          )
        ];
        this.createFilter('Data',uniqueDates,this.filtersParent,type,this.fillerData,data);
        break;
      case 'inshop':
        this.createFilter('Shop',['Yes','No'],this.filtersParent,type,this.fillerData,data);
        break;
      default:
        break;
    }    
  }

  createFilter(type,data,parent,engType,fillerData,allData){
    let filter = document.createElement('div');
    filter.className = 'd-filters__dropMenuParent';

    let selector = document.createElement('span');
    selector.className = 'selector';
    selector.setAttribute('data-filter','')

    filter.addEventListener('click',(e)=>{
      
      // checking if i clicked the remove element
      if(e.target.hasAttribute('data-remove')){
        filter.remove();
        this.filterCounter--;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        //Update Table
        this.removeFilter(engType);
      }
      
      if(e.target.tagName === "INPUT"){
        return;
      }
      
      filter.querySelector('.d-dropmenu').classList.toggle('open');
    })

    filter.innerHTML = `
      <div class="d-topmenu">
        <svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M2.8125 3.32031H27.1875V9.27128L18.75 17.8794V24.182L11.25 27.1132V17.8794L2.8125 9.27128V3.32031ZM4.6875 5.19531V8.5056L13.125 17.1137V24.3673L16.875 22.9017V17.1137L25.3125 8.5056V5.19531H4.6875Z" fill="white"/>
        </svg>
        <p class="text">${type} : </p>
        <svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M6.2477 9.29883L14.9977 18.0488L23.7477 9.29883L25.0735 10.6247L14.9977 20.7005L4.92188 10.6247L6.2477 9.29883Z" fill="#3D3D3D"/>
        </svg>
      </div>
    `
    ;
    let drop = document.createElement('div');
    drop.className="d-dropmenu";
    drop.innerHTML=`
      <div class="d-dropmenu__filter-name">
        <p class="d-dropmenu__name">${type}</p>
        <span data-remove="remove" class="d-dropmenu__remove">X</span>
      </div>

      <div class="d-dropmenu__filter-search">
        <input class="d-dropmenu__input js-input-drop-search" type="text" id="search-${type}" placeholder=" ">
        <label class="d-dropmenu__label" for="search-${type}">${type}</label>
      </div>

      <div class="d-dropmenu__filter-categories">
          
      </div>
    `
    
    filter.appendChild(drop);

    filter.querySelector('.text').appendChild(selector);
    const searchInput = filter.querySelector('.js-input-drop-search');
    let filters = [];//will popupalte with search input

    searchInput.addEventListener('input',(e)=>{
      const regex = new RegExp(`^${e.target.value}`, "i");
      console.log(e.target);
      // console.log(e.target.parentElement.parentElement.parentElement.querySelector('.d-topmenu').querySelector('.selector'));
      let selecotr = e.target.parentElement.parentElement.parentElement.querySelector('.d-topmenu').querySelector('.selector')
      
      filters.forEach(ele=>{
        if(!regex.test(ele.value)){
          ele.html.classList.add('hide');
        }else{
          ele.html.classList.remove('hide');
        }
      })
    })

    searchInput.addEventListener('keydown',(e)=>{
      if (e.key === 'Enter' || e.keyCode === 13) {
        selector.innerHTML = e.target.value;
        this.updateTable(engType,e.target.value,fillerData,allData);
        drop.classList.toggle('open');
      }
    })

    





    data.forEach(element => {
      let ele = document.createElement('div');
      ele.className= 'd-dropmenu__category';
      ele.setAttribute('data-element',element)
      ele.innerHTML=`<p class="d-dropmenu__text">${element}</p>`;

      ele.addEventListener('click',(e)=>{
        selector.innerHTML = element;
        selector.dataset.filter = element;

        this.updateTable(engType,element,fillerData,allData);
      })
      drop.querySelector('.d-dropmenu__filter-categories').appendChild(ele);
      const object = {
        html:ele,
        value: element
      }
      filters.push(object);
    });
    this.filters.push({type:engType,filter:filter,drop:drop,selector:selector});
    
    parent.appendChild(filter);
  }

  async updateTable(name,filter,fillerData,allData){
    if(name == 'categorie'||name == 'material'||name=='gender'){
      let id = undefined;
      
      id = fillerData.materials.find(item => item.material == filter);
      if(id == undefined){
        id = fillerData.categories.find(item => item.categorie == filter);
      }
      if(id == undefined){
        id = fillerData.genders.find(item => item.gender == filter);
      }
      if(paramsURL.has(name)){
        if(id == undefined){
          id = {id:''}
        }
          paramsURL.set(name,id.id);
      }else{
        if(id == undefined){
          id = {id:''}
        }
        paramsURL.append(name,id.id);
      }
    }else if (name == 'inshop'){
      let bool = false;
      if(filter == 'Yes'){
        bool = true;
      }
      if(paramsURL.has(name)){
        paramsURL.set(name,bool);
      }else{
        paramsURL.append(name,bool);
      }
    }else if (name == 'date'){
      const input = filter;

      const [day, month, year] = input.split('/');

      // convert input → yyyy-mm-dd
      const target = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

      // find matches (ignore time part)
      const result = allData.date_created.filter(d => d.slice(0, 10) === target);

      if(paramsURL.has(name)){
        paramsURL.set(name,result[0]);
      }else{
        paramsURL.append(name,result[0]);
      }
    }else{
      if(paramsURL.has(name)){
        paramsURL.set(name,filter);
      }else{
        paramsURL.append(name,filter);
      }
    }

    await table.getData();

    this.selectedRows.clear();
    this.deleteButton.classList.remove('open');
    this.buildTable();
  }

  async removeFilter(name){
    if(paramsURL.has(name)){
      paramsURL.set(name,'');
    }
    await table.getData();
    this.buildTable();
  }

  async getData(){
    try {
      const response = await fetch(`/products?${paramsURL.toString()}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      this.products = await response.json();
      this.totalProducts = this.products.length;
      this.tableParent.style.height = `${this.totalProducts * this.row_height}px`;

    } catch (error) {
      console.error('Error fetching products:', error);
    }
  }
}















class Overlay {
  constructor(){
    this.sliderData = [];
    this.catalogData = [];

    this.productInfo = {
      id:'',
      name: '',
      categorie: '',
      categorie_id: '',
      material: '',
      material_id: '',
      gender: '',
      gender_id: '',
      price: '',
      discount: '0.00',
      inshop: false,
      description: '',
      created_at: '',
      total_stock: 0,
    };
    this.variants = [];
    
    this.currentVariant;
    this.currentImage;
    this.imageURLPlaceholder = [];

    this.rowArray = [];

    this.closeButt = document.querySelector('.js-close-butt');

    this.overlay = document.querySelector('.js-product-overlay')

    this.nameInput = this.overlay.querySelector('.js-name-input');
    
    this.categorieInput = this.overlay.querySelector('.js-category-value');
    this.categorieDrop = this.overlay.querySelector('.js-category-drop');

    this.materialInput = this.overlay.querySelector('.js-material-value');
    this.materialDrop = this.overlay.querySelector('.js-material-drop');

    this.genderInput = this.overlay.querySelector('.js-gender-value');
    this.genderDrop = this.overlay.querySelector('.js-gender-drop');

    this.stockInput = this.overlay.querySelector('.js-stock-value');

    this.priceInput = this.overlay.querySelector('.js-price-input');

    this.discountInput = this.overlay.querySelector('.js-discount-input');

    this.dateInput = this.overlay.querySelector('.js-date-input');

    this.shopInput = this.overlay.querySelector('.js-shop-input');

    this.descriptionInput = this.overlay.querySelector('.js-description-input');

    this.imageInput = this.overlay.querySelector('.js-image-input');
    this.dropArea = this.overlay.querySelector('.js-drop-area');
    this.imageUpload = this.overlay.querySelector('.js-image-upload');
    this.imageOverlay = this.overlay.querySelector('.js-image-overlay');


    this.sizeButt = this.overlay.querySelector('.js-size-button');
    this.sizeDrop = this.overlay.querySelector('.js-size-drop');

    this.sliderButton = this.overlay.querySelector('.js-slider-button');
    this.catalogButton = this.overlay.querySelector('.js-catalog-button');

    this.variantButt = this.overlay.querySelector('.js-variant-button');
    this.variantDrop = this.overlay.querySelector('.js-variant-drop');

    this.headData = this.overlay.querySelector('.js-head-data');
    this.tableData = this.overlay.querySelector('.js-table-data');
    this.headSpacer = this.overlay.querySelector('.js-head-spacer');
    
    this.deleteButton = this.overlay.querySelector('.js-delete-variant');


    this.finishButton = this.overlay.querySelector('.js-finish-button');
  }







  eventListeners(){
    this.nameInput.addEventListener('input',(e)=>{
      this.productInfo.name = e.target.value;
      // console.log(this.productInfo);
      this.removeClass();
    })
    this.categorieInput.addEventListener('click',(e)=>{
      this.categorieDrop.classList.toggle('open');
      this.removeClass ()
    })
    this.materialInput.addEventListener('click',(e)=>{
      this.materialDrop.classList.toggle('open');
      this.removeClass ()
    })
    this.genderInput.addEventListener('click',(e)=>{
      this.genderDrop.classList.toggle('open');
      this.removeClass ()
    })

    this.priceInput.addEventListener('input',(e)=>{
      this.productInfo.price = e.target.value;
      this.removeClass ()
    })
    //event to add .00 at the end
    this.priceInput.addEventListener('blur', () => {
      let value = parseFloat(this.priceInput.value);

      if (!isNaN(value)) {
        this.priceInput.value = value.toFixed(2); // adds .00
        this.productInfo.price = this.priceInput.value;
      } else {
        this.priceInput.value = '';
      }
    })

    this.discountInput.addEventListener('input',(e)=>{
      this.productInfo.discount = e.target.value;
      this.removeClass ()
    })
    //event to add .00 at the end
    this.discountInput.addEventListener('blur', () => {
      let value = parseFloat(this.discountInput.value);

      if (!isNaN(value)) {
        this.discountInput.value = value.toFixed(2); // adds .00
        this.productInfo.discount = this.discountInput.value;
      } else {
        this.discountInput.value = '';
      }
    })

    this.descriptionInput.addEventListener('input',(e)=>{
      this.productInfo.description = e.target.value;
      this.removeClass ()
    })

    this.shopInput.addEventListener('click',(e)=>{
      this.shopInput.classList.toggle('checked');
      
      if(!this.productInfo.inshop){
        this.productInfo.inshop = true;
        this.shopInput.querySelector('.checkbox-text').innerHTML = 'Yes';
      }else{
        this.productInfo.inshop = false;
        this.shopInput.querySelector('.checkbox-text').innerHTML = 'No';
      }
    })

    this.closeButt.addEventListener('click',(e)=>{
      this.closeOverlay(table.productOverlay,table.overlay);
    })


    this.imageInput.addEventListener('click',(e)=>{
      let images = this.imageInput.querySelectorAll('.image-input');
      this.removeClass();
      images.forEach(ele => {
        ele.classList.remove('selected');
      });
      e.target.classList.add('selected');
      this.currentImage = {ele:e.target,index :e.target.getAttribute('data-index')};
      this.imageOverlay.querySelector('.img').src = e.target.querySelector('img').src;
      // console.log(this.currentImage.index);
    })







    // // Handle drop
    this.dropArea.addEventListener('dragenter',(e)=>{
      e.preventDefault();
    })
    this.dropArea.addEventListener('dragover',(e)=>{
      e.preventDefault();
    })
    this.dropArea.addEventListener('dragleave',(e)=>{
      e.preventDefault();
    })

    this.dropArea.addEventListener('drop', (e) => {
      e.preventDefault();

      if(this.currentVariant==undefined){
        return;
      }
      
      this.updateImages(e.dataTransfer.files);
    });
    this.imageUpload.addEventListener('click',(e)=>{
      this.removeClass();
      if(this.currentVariant==undefined){
        e.preventDefault();
        return;
      }
    })
    this.imageUpload.addEventListener('change', (e) => {
      // handleFiles(this.imageUplaod.files);
      if(this.currentVariant==undefined) return;
      this.updateImages(e.target.files);
      this.imageUpload.value = '';
    });
    









    this.sizeButt.addEventListener('click',(e)=>{
      this.sizeDrop.classList.toggle('open');
    });
    this.variantButt.addEventListener('click',(e)=>{
      this.variantDrop.classList.toggle('open');
    })

    this.sliderButton.addEventListener('click', async (e)=>{
      // console.log(this.currentVariant);
      // console.log(this.variants[this.currentVariant.index].images);
      let permition = this.variants[this.currentVariant.index].images.every(image =>{
        try{
          new URL(image.url);
          return true;
        }catch{
          return false;
        }
      })
      if(permition){
        let body = [this.productInfo.id,this.currentVariant.id]

        const response = await fetch(`/sliderData`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        });

        const data = await response.json();
        console.log(data);
        if(data.success){
          this.sliderButton.classList.add('selected');
          //editing code
          getSliderData();
        }
      }
    })
    this.catalogButton.addEventListener('click', async (e)=>{
      let permition = this.variants[this.currentVariant.index].images.every(image =>{
        try{
          new URL(image.url);
          return true;
        }catch{
          return false;
        }
      })
      if(permition){
        let body = [this.productInfo.id,this.currentVariant.id]

        const response = await fetch(`/catalogData`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        });

        const data = await response.json();
        console.log(data);
        if(data.success){
          this.catalogButton.classList.add('selected');
          //editing code
          getCatalogData();
        }
      }
    })













    this.deleteButton.addEventListener('click',async (e)=>{
      console.log('deleating');
      // console.log(this.currentVariant);
      // const response = await fetch(`/variants/${this.currentVariant.id}`, {
      //   method: "DELETE"
      // });
      // const data = await response.json();
      // if(data.success){
      //   this.currentVariant.row.remove();
      //   this.currentVariant = {};
      // }

      if (!this.currentVariant) return;

      const variantIndex = this.currentVariant.index;
      const variant = this.variants[variantIndex];

      // ==================================
      // EXISTING VARIANT -> DELETE SERVER
      // ==================================
      if (variant.variant_id) {

        const response = await fetch(
          `/variants/${variant.variant_id}`,
          {
            method: 'DELETE'
          }
        );

        const data = await response.json();

        if (!data.success) {
          console.log('Failed deleting variant');
          return;
        }
      }

      // ==================================
      // LOCAL DELETE
      // ==================================
      this.variants.splice(variantIndex, 1);
      this.imageURLPlaceholder.splice(variantIndex, 1);

      this.currentVariant = undefined;

      this.buildTable();

      // select first variant if available
      if (this.rowArray.length > 0) {
        this.rowArray[0].click();
      }
    })



























    

    this.finishButton.addEventListener('click',async (e)=>{
      
      let permition = this.addClass()
      // this.addClass();

      if(!permition) return;

      if(this.productInfo.id != ''){
        const formData = new FormData();

        const cleanVariants = this.variants.map((variant, vIndex) => {
        const cleanImages = variant.images.map((img, iIndex) => {

          if (img.url instanceof File) {
            const key = `file_${vIndex}_${iIndex}`;

            formData.append(key, img.url);

            return {
              image_slot: iIndex,
              type: "file",
              value: key,
              image_id: img.image_id || ""
            };
          }

          return {
            image_slot: iIndex,
            type: "url",
            value: img.url || "",
            image_id: img.image_id || ""
          };
          });
          return {
            ...variant,
            images: cleanImages
          };
        });

        formData.append("data", JSON.stringify({
          product:  this.productInfo,
          variants: cleanVariants
        }));

        const response = await fetch(`/products/${ this.productInfo.id}`, {
          method: "PUT",
          body: formData
        });

        const data = await response.json()
        
        console.log(data);
        this.closeOverlay(table.productOverlay,table.overlay);
        await table.getData();
        table.buildTable();
        table.deleteButton.classList.remove('open');
        table.selectedRows.clear();
        return;
      }


      const formData = new FormData();
      const filesMap = [];

      const cleanVariants = this.variants.map((variant, vIndex) => {
        const cleanImages = variant.images.map((img, iIndex) => {

          if (typeof img.url === "string") {
          return {
              image_slot: img.image_slot,
              type: "url",
              value: img.url
            };
          }

          if (img.url instanceof File) {
            const key = `file_${vIndex}_${iIndex}`;

            formData.append(key, img.url);

            return {
              image_slot: img.image_slot,
              type: "file",
              value: key
            };
          }
        });
        return {
          ...variant,
          images: cleanImages
        };
      });
      const payload = {
        product: this.productInfo,
        variants: cleanVariants
      };

      this.finishButton.style.pointerEvents = 'none';
      this.finishButton.style.opacity = '0.4';
      formData.append("data", JSON.stringify(payload)); //req.body.data

      const response = await fetch("/addProduct", {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      if(data.success){
        this.finishButton.style.pointerEvents = 'all';
        this.finishButton.style.opacity = '1';
      }else{
        this.finishButton.style.pointerEvents = 'all';
        this.finishButton.style.opacity = '1';
      }

      console.log(data);
      this.closeOverlay(table.productOverlay,table.overlay);

      await table.getData();
      table.buildTable();
      table.deleteButton.classList.remove('open');
      table.selectedRows.clear();
    })
    
  }
















  removeClass (){
    this.nameInput.parentElement.classList.remove('wrong')
    this.categorieInput.parentElement.classList.remove('wrong');
    this.materialInput.parentElement.classList.remove('wrong');
    this.genderInput.parentElement.classList.remove('wrong');
    this.priceInput.parentElement.classList.remove('wrong');
    this.discountInput.parentElement.classList.remove('wrong');
    this.descriptionInput.parentElement.classList.remove('wrong');
    this.imageInput.classList.remove('wrong');
  }
  addClass (){
    let bool = true;
    if(this.nameInput.value == ''){
      this.nameInput.parentElement.classList.add('wrong');
      bool = false
    }
    if(this.productInfo.categorie == ''){
      this.categorieInput.parentElement.classList.add('wrong');
      bool = false
    }
    if(this.productInfo.material == ''){
      this.materialInput.parentElement.classList.add('wrong');
      bool = false
    }
    if(this.productInfo.gender == ''){
      this.genderInput.parentElement.classList.add('wrong');
      bool = false
    }
    if(this.productInfo.price == ''){
      this.priceInput.parentElement.classList.add('wrong');
      bool = false
    }
    if(this.productInfo.description == ''){
      this.descriptionInput.parentElement.classList.add('wrong');
      bool = false
    }
    if(this.productInfo.inshop){
      if(this.variants.length == 0){
        console.log('fill the data');
        this.imageInput.classList.add('wrong');
        bool = false
      }
      if(this.productInfo.inshop){
        const allImagesFilled = this.variants.every(variant =>
          variant.images.every(img =>
            img.url instanceof File || (typeof img.url === "string" && img.url.trim() !== "")
          )
        );
        console.log(allImagesFilled);
        if(!allImagesFilled){
          this.imageInput.classList.add('wrong');
          console.log('u need to upload all images');
          bool = false
        }
      }
    }
    return bool;
  }








  buildDropdowns(){
    //add dropdown categories for d-dropdown
    fillerData.categories.forEach(categorie=>{
      let ele = document.createElement('div');
      ele.className = "d-dropmenu__category";
      ele.setAttribute('data-value',categorie.categorie);
      ele.setAttribute('data-id',categorie.id);
      ele.innerHTML = `
        <p class="d-dropmenu__text">${categorie.categorie}</p>
      `;
      ele.addEventListener('click',(e)=>{
        if(e.target.hasAttribute('data-value')){
          this.categorieInput.querySelector('.text').innerHTML = e.target.getAttribute('data-value');
          this.productInfo.categorie = e.target.getAttribute('data-value');
          this.productInfo.categorie_id = e.target.getAttribute('data-id');
        }
      })
      this.categorieDrop.querySelector('.d-dropmenu__filter-categories').appendChild(ele);
    })

    fillerData.materials.forEach(material=>{
      let ele = document.createElement('div');
      ele.className = "d-dropmenu__category";
      ele.setAttribute('data-value',material.material);
      ele.setAttribute('data-id',material.id);
      ele.innerHTML = `
        <p class="d-dropmenu__text">${material.material}</p>
      `;
      ele.addEventListener('click',(e)=>{
        if(e.target.hasAttribute('data-value')){
          this.materialInput.querySelector('.text').innerHTML = e.target.getAttribute('data-value');
          this.productInfo.material = e.target.getAttribute('data-value');
          this.productInfo.material_id = e.target.getAttribute('data-id');
        }
      })
      this.materialDrop.querySelector('.d-dropmenu__filter-categories').appendChild(ele);
    })

    fillerData.genders.forEach(gender=>{
      let ele = document.createElement('div');
      ele.className = "d-dropmenu__category";
      ele.setAttribute('data-value',gender.gender);
      ele.setAttribute('data-id',gender.id);
      ele.innerHTML = `
        <p class="d-dropmenu__text">${gender.gender}</p>
      `;
      ele.addEventListener('click',(e)=>{
        if(e.target.hasAttribute('data-value')){
          this.genderInput.querySelector('.text').innerHTML = e.target.getAttribute('data-value');
          this.productInfo.gender = e.target.getAttribute('data-value');
          this.productInfo.gender_id = e.target.getAttribute('data-id');
        }
      })
      this.genderDrop.querySelector('.d-dropmenu__filter-categories').appendChild(ele);
    })

    //handeling the rows and sizes 

    fillerData.sizes.forEach(size=>{
      let ele = document.createElement('div');
      ele.className = "d-dropmenu__category";
      ele.setAttribute('data-value',size.size);
      ele.setAttribute('data-id',size.id);
      ele.innerHTML = `
        <p class="d-dropmenu__text">${size.size}</p>
      `;

      ele.addEventListener('click',(e)=>{
        if(e.target.hasAttribute('data-value')){

          if(this.variants.length == 0){
            return;
          }else{
            const newSize = {
              size: size.size,
              size_id: size.id,
              stock: 0,
              stock_id: ''
            };

            this.variants.forEach(v => {
              if (!v.sizes.some(s => s.size_id === newSize.size_id)) {
                v.sizes.push({ ...newSize }); // clone to avoid shared reference
              }
            });
          }
          // console.log(this.variants[0].sizes === this.variants[1].sizes);
          this.buildTable();
        }
      })

      this.sizeDrop.querySelector('.d-dropmenu__filter-categories').appendChild(ele);
    })

    fillerData.colors.forEach(color=>{
      let ele = document.createElement('div');
      ele.className = "d-dropmenu__category";
      ele.setAttribute('data-value',color.color);
      ele.setAttribute('data-id',color.id);
      ele.innerHTML = `
        <p class="d-dropmenu__text">${color.color}</p>
      `;

      ele.addEventListener('click',(e)=>{
        if (!e.target.hasAttribute('data-value')) return;
        const colorId = color.id;

        const exists = this.variants.some(
          variant => String(variant.color_id) === String(colorId)
        );

        if (exists) {
          console.log('Color already exists');
          return;
        }

        if(e.target.hasAttribute('data-value')){
          // this.addVariant(e.target.getAttribute('data-value'))
          let object;
          const createVariant = (color, baseVariant = null) => {
            return {
              variant_id: '',
              color_id: color.id,
              color: color.color,

              images: baseVariant?.images
                ? baseVariant.images.map(() => ({
                    img_URL: '',
                    img_id: ''
                  }))
                : Array.from({ length: 3 }, (_, i) => ({
                    image_id: '',
                    image_slot: i,
                    url: '',
                  })),

              sizes: baseVariant?.sizes
                ? baseVariant.sizes.map(s => ({
                    ...s,
                    stock_id: '',
                    stock: 0
                  }))
                : []
            };
          };
          const createImageUrlPlaceholder = () =>{
            return Array.from({ length: 3 }, () => "");
          }
          if(this.variants.length == 0){
            object = createVariant(color);
          }else{
            const base = this.variants[0];
            console.log(base,base.sizes.length);

            const firstSizeOnly = {
              ...base,
              sizes: base.sizes.length
                ? [
                    {
                      ...base.sizes[0],
                      stock: null // or '' if you prefer empty string
                    }
                  ]
                : []
            };


            
            object = createVariant(color, base.sizes.length > 0 || base.images?.length ? base : null);
          }
          this.imageURLPlaceholder.push(createImageUrlPlaceholder());
          this.variants.push(object);

          // console.log(this.variants[0]===this.variants[1]);
          this.buildTable();
        }
      })

      this.variantDrop.querySelector('.d-dropmenu__filter-categories').appendChild(ele);
    })
  }



  buildTable(){

    this.rowArray = [];
    
    this.headData.innerHTML = `
    <div class="name-wraper" id="name">
      <svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M8.60352 17.9199H21.3973V19.7949H8.60352V17.9199Z" fill="white"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M2.5 3.6543H12.5873L15.4144 7.12796H27.5V26.3456H2.5V3.6543ZM4.375 5.5293V24.4706H25.625V9.00296H14.5229L11.6958 5.5293H4.375Z" fill="white"/>
      </svg>
      <div class="name">Ngjyra</div>
    </div>
    <div class="spacer js-head-spacer"></div>`;
    this.tableData.innerHTML = '';

    //builds header =========================================================================================================================
    
    if(this.variants.length == 0){
      return;
    }
    this.variants[0].sizes.forEach((size,index)=>{
      let ele = document.createElement('div');
      ele.className = 'name-wraper number-input';
      ele.setAttribute('data-index',index);
      ele.innerHTML = `
        <svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M1.85742 2.64258H10.3574V11.1426H1.85742V2.64258ZM3.35742 4.14258V9.64258H8.85742V4.14258H3.35742Z" fill="white"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M14.1016 1.6875L22.3119 3.88746L20.112 12.0978L11.9016 9.89787L14.1016 1.6875ZM15.1622 3.52462L13.7387 8.83721L19.0513 10.2607L20.4748 4.94812L15.1622 3.52462Z" fill="white"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M1.85742 13.6426H10.3574V22.1426H1.85742V13.6426ZM3.35742 15.1426V20.6426H8.85742V15.1426H3.35742Z" fill="white"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M12.8574 13.6426H21.3574V22.1426H12.8574V13.6426ZM14.3574 15.1426V20.6426H19.8574V15.1426H14.3574Z" fill="white"/>
        </svg>
        <div class="name">${size.size}</div>
      `;
      ele.addEventListener('click',(e)=>{
        console.log('removing size ',size.size,' at index ', index);
        const sizeId = size.size_id;

        this.variants.forEach(variant => {

          const sizeIndex = variant.sizes.findIndex(
            s => String(s.size_id) === String(sizeId)
          );

          if (sizeIndex === -1) return;

          const sizeObj = variant.sizes[sizeIndex];

          // existing stock in DB
          if (sizeObj.stock_id) {

            console.log('removing from db');
            

            // placeholder route
            fetch(`/stocks/${sizeObj.stock_id}`, {
              method: 'DELETE'
            }).catch(console.error);
          }

          variant.sizes.splice(sizeIndex, 1);
        });

        this.buildTable();
      })
      this.headData.appendChild(ele);
    })

    //builds table =========================================================================================================================
    
    this.variants.forEach((variant,indexX)=>{
      // console.log(this.variants);
      
      let row = document.createElement('div');
      row.className = 'row'
      row.setAttribute('data-color',variant.color);
      row.setAttribute('data-index',indexX);
      row.innerHTML = 
      `<div class="select"></div>
      <div class="column" id="c-name">
        <span class="bg-value">${variant.color}</span>
      </div>
      <div class="table-spacer js-table-spacer"></div>`;

      let spacer = row.querySelector('.js-table-spacer');

      row.addEventListener('click',(e)=>{
        this.currentVariant = {row:row,index:indexX,id:this.variants[indexX].variant_id};

        const exists = this.sliderData.some(item => item.variant_id == this.currentVariant.id);
        const exists2 = this.catalogData.some(item => item.variant_id == this.currentVariant.id);

        // console.log(exists)
        
        if(exists){
          this.sliderButton.classList.add('selected');
        }else{
          this.sliderButton.classList.remove('selected');
        }
        if(exists2){
          this.catalogButton.classList.add('selected');
        }else{
          this.catalogButton.classList.remove('selected');
        }

        
        this.rowArray.forEach(ele=>{
          ele.classList.remove('selected');
        })
        row.classList.add('selected');

        let image = this.imageInput.querySelectorAll('.image-input');
        image.forEach((img,index)=>{
          img.querySelector('img').src = this.imageURLPlaceholder[this.currentVariant.index][index];
        })
        this.imageOverlay.querySelector('.img').src = image[0].querySelector('img').src;
        this.currentImage = {index:image[0].getAttribute('data-index'),ele:image[0]}
      });

      if(indexX == 0){
        row.click();
      }
      this.rowArray.push(row);

      variant.sizes.forEach((size,indexY)=>{
        let col = document.createElement('div');
        col.className = 'column c-number-input';
        col.setAttribute('data-X',indexX);
        col.setAttribute('data-Y',indexY);
        col.innerHTML = `<input type="number" class="input-value" value="${size.stock}" placeholder="0">`;
        col.querySelector('.input-value').addEventListener('input',(e)=>{
          this.variants[indexX].sizes[indexY].stock = Number(e.target.value);
        });

        // console.log(this.variants);
        row.insertBefore(col,spacer);
      })
      // row.insertBefore(this.addSizes(variation.stock,index),spacer);
      // })
      
      // console.log(this.inputValues);
      // this.rowArray.push(ele);
      this.tableData.appendChild(row);
    })
  }




  updateImages(files){
    // console.log(this.variants[this.currentVariant.index]);
    if(files.length == 0) return;
    const file = files[0];
    // return;
    this.variants[this.currentVariant.index].images[this.currentImage.index].url = file;

    const url = URL.createObjectURL(file);
    this.imageURLPlaceholder[this.currentVariant.index][this.currentImage.index] = url;
    
    this.currentImage.ele.querySelector('img').src = url;
    this.imageOverlay.querySelector('.img').src = url;
  }
  
  openOverlay(productOverlay,overlay){
    productOverlay.classList.add('open');
    overlay.classList.add('open');
    let images = this.imageInput.querySelectorAll('.image-input');
    this.currentImage = {ele:images[0],index:images[0].getAttribute('data-index')}
    this.imageOverlay.querySelector('.img').src = images[0].querySelector('img').src;

  }
  closeOverlay(productOverlay,overlay){

    //Editing code
    this.imageURLPlaceholder.flat().forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });


    this.headData.innerHTML = `
    <div class="name-wraper" id="name">
      <svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M8.60352 17.9199H21.3973V19.7949H8.60352V17.9199Z" fill="white"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M2.5 3.6543H12.5873L15.4144 7.12796H27.5V26.3456H2.5V3.6543ZM4.375 5.5293V24.4706H25.625V9.00296H14.5229L11.6958 5.5293H4.375Z" fill="white"/>
      </svg>
      <div class="name">Ngjyra</div>
    </div>
    <div class="spacer js-head-spacer"></div>`;
    this.tableData.innerHTML = '';
    productOverlay.classList.remove('open');
    overlay.classList.remove('open');
    this.sliderButton.classList.remove('open');
    this.catalogButton.classList.remove('open');
    this.currentVariant = undefined;
    this.currentImage = undefined;
    this.imageURLPlaceholder= [];
    let images = this.imageInput.querySelectorAll('.image-input');
    images.forEach(image=>{
      image.querySelector('.img').src = '';
    });
    this.imageOverlay.querySelector('.img').src = '';

    this.productInfo = {
      id:'',
      name: '',
      categorie: '',
      categorie_id: '',
      material: '',
      material_id: '',
      gender: '',
      gender_id: '',
      price: '',
      discount: '0.00',
      inshop: false,
      description: '',
      created_at: '',
      total_stock: 0,
    };
    this.variants = [];
    this.populateOverlay();

  }


  async openOverlayData(productOverlay,overlay,dataPromise){
    // console.log(this.sliderData,this.catalogData);

    productOverlay.classList.add('open');
    overlay.classList.add('open');
    this.sliderButton.classList.add('open');
    this.catalogButton.classList.add('open');

    let x = await dataPromise;
    let data = x.data;
    // console.log(data);

    this.productInfo = data.product;
    this.variants = data.variants;

    const createArr = ()=>{
      return Array.from({ length: 3 }, (_, i) => ({
        image_id: '',
        image_slot: i,
        url: '',
      }));
    }
    let arr = createArr()

    this.variants.forEach(variant=>{
      if(!Array.isArray(variant.images) || variant.images.length === 0){
      // if(variant.images.length == 0){
        variant.images = arr;
      }
    })



    const createImageUrlPlaceholder = (arr) =>{
      if(arr.length == 0){
        return Array.from({ length: 3 }, () => "");
      }
      return arr.slice(0, 3).map(item => item.url);
    }
    data.variants.forEach((variant,index)=>{
      this.imageURLPlaceholder.push(createImageUrlPlaceholder(variant.images));
    })

    let images = this.imageInput.querySelectorAll('.image-input');
    this.currentImage = {ele:images[0],index:images[0].getAttribute('data-index')};
    this.imageOverlay.querySelector('.img').src = images[0].querySelector('img').src;
    
    console.log(this.variants);

    this.populateOverlay();
    
    this.buildTable();

    // this.inputValues = {
    //   name: x.data.product.name,
    //   categorie: x.data.product.categorie,
    //   material: x.data.product.material,
    //   gender: x.data.product.gender,
    //   price: x.data.product.price,
    //   discount: x.data.product.discount,
    //   inshop: x.data.product.inshop,
    //   description: x.data.product.description,
    //   variations: x.data.variants,
    // }

    // console.log(this.inputValues);
    
    // this.nameInput.value = x.data.product.name;
  }


  populateOverlay(){
    this.nameInput.value = this.productInfo.name;
    this.categorieInput.querySelector('.text').innerHTML = this.productInfo.categorie;
    this.materialInput.querySelector('.text').innerHTML = this.productInfo.material;
    this.genderInput.querySelector('.text').innerHTML = this.productInfo.gender;
    this.stockInput.querySelector('.text').innerHTML = this.productInfo.total_stock;
    this.priceInput.value = this.productInfo.price;
    this.discountInput.value = this.productInfo.discount;
    this.descriptionInput.value = this.productInfo.description;
    if (this.productInfo.inshop) {
      this.shopInput.classList.add('checked');
      this.shopInput.querySelector('.checkbox-text').innerHTML = 'Yes';
    } else {
      this.shopInput.classList.remove('checked');
      this.shopInput.querySelector('.checkbox-text').innerHTML = 'No';
    }
  }
}









async function getFullProduct (id = '2') {
  const response = await fetch(`/products/${id}/full`);

  const data = await response.json();
  
  return data;
}

let fillerData;


async function getFillerData() {
  try {
    const response = await fetch('/fillerdata');
    
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}



const overlay = new Overlay();
const table = new Table();
// table.eventListeners();




async function getSliderData(){
  const response = await fetch(`/sliderData`);
  const data = await response.json();
  overlay.sliderData = data
}
async function getCatalogData(){
  const response = await fetch(`/catalogData`);
  const data = await response.json();
  overlay.catalogData = data
}



async function getAuthUser () {
  const res = await fetch('/user');
  const data = await res.json();
  if(data.success){
    console.log(data.username);
    document.querySelector('.js-user').innerHTML = `Pershendetje: ${data.username}`;
  }else{
    console.log(data.message);
  }
}


(async () => {
  fillerData = await getFillerData();
  

  getSliderData();
  getCatalogData();

  await table.getData();
  await table.initTable();
  table.fillerData = fillerData;
  table.eventListeners();
  // table.buildTable(Products);


  overlay.eventListeners();
  overlay.buildDropdowns();

  getAuthUser()
})();



async function getFilterData (object) {
  try {
    const response = await fetch(`/products/${object}`);

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error fetching products:', error);
  }
}

let logout = document.querySelector('.logout-button');

// window.addEventListener('pageshow', (event) => {
//   if (event.persisted) {
//     window.location.reload();
//   }
// });

logout.addEventListener('click',async (e)=>{
  const response = await fetch(`/logout`);
  const data = await response.json();

  if(data.success){
    window.location.href = "/login";
  }
})