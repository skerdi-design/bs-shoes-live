const dropArea = document.getElementById('dropArea');
const fileInput = document.getElementById('fileInput');

const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];

// Open file picker on click
dropArea.addEventListener('click', () => fileInput.click());

// Highlight on drag
dropArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropArea.classList.add('dragover');
});

dropArea.addEventListener('dragleave', () => {
  dropArea.classList.remove('dragover');
});

// Handle drop
dropArea.addEventListener('drop', (e) => {
  e.preventDefault();
  dropArea.classList.remove('dragover');
  handleFiles(e.dataTransfer.files);
});

// Handle manual selection
fileInput.addEventListener('change', () => {
  handleFiles(fileInput.files);
});

function handleFiles(files) {

  [...files].forEach(file => {
    if (!allowedTypes.includes(file.type)) {
      return;
    }

    const div = document.createElement('div');
    div.classList.add('file-item');
    div.textContent = file.name;
  });
}













const url = new URL(window.location.origin + '/orders');
const paramsURL = new URLSearchParams({
  names: "",
  dates: "",
  ids: "",
  created_from: "",
  product_names: "",
  color_id: "",
  size_id: "",
  amounts: "",
  statuses: "",
  returned: "",
  page:'1'
});

let fillerData ;

async function getFillerData() {
  try {
    const response = await fetch('/fillerdata');
    
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    let data = await response.json();
    fillerData = data;
    // fillerData.returned = [{'kthime':true,'E re':false}]
    return data;

  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}


class Orders {

  constructor(){

    this.pagination = [];
    this.elements = [];
    
    this.orderParent = document.querySelector(".js-order-parent");
    
    this.fillerData = [];
    this.filterData = [];
    
    this.orders = [];
    this.downloaded = [];
    this.checked = [];
    this.scanned = [];
    this.allOrders = [];
    this.returned = [];//3


    this.filterButton = document.querySelector('.js-filter-button');
    this.filterDrop = document.querySelector('.js-filter-drop');
    this.filterNotification = document.querySelector('.js-filter-notification');
    this.filterCounter = 0;
    this.filtersParent = document.querySelector('.js-filters-parent');
    this.filterData;
    this.filters = [];


    this.downloadExcelButt = document.querySelector('.js-excel-download');
    this.dropArea = document.querySelector('.js-drop-area');
    this.fileUpload = document.querySelector('.js-file-upload');

    this.barcodeScanner = document.querySelector('.js-barcode-scanner');

    this.radioButton = document.querySelector('.js-radio-button');
    this.radioState = false;

    this.paginationParent = document.querySelector('.js-pagination-parent');
    this.scrollDom = document.querySelector('.js-scroll-dom');

    this.markAllButton = document.querySelector('.js-mark-all')
  }

  eventListeners () {
    this.filterButton.addEventListener('click',async(e)=>{
      this.filterDrop.classList.toggle('open');

      if(e.target.hasAttribute('data-value')){
        
        if(!this.radioState){
          this.filterData = await this.getFilterData(e.target.getAttribute('data-value'));
        }else{
          this.filterData = await this.getDoneFilterData(e.target.getAttribute('data-value'));
        }
        //if there are no objects ====================================================================================================================
        this.createFilters(e.target.getAttribute('data-value'),this.filterData);
        
        if (this.filterData.ids == null) {
          console.log('No filter data available');
          return;
        }

      }else{
        return;
      }

    })

    this.downloadExcelButt.addEventListener('click', async (e)=>{
      console.log('downloading excel');

      if(this.radioState == true){

        if(this.allOrders.length == 0){
          return;
        }
        this.downloadOrdersExel();
        return;
      } 
      if(this.orders.length == 0) return;

      let response = await this.updateStatuses(this.orders,'downloaded');
      //prepare for excel downloading ==================================================================

      if(!response.success) return;
      // console.log(data);

      this.downloadExcel();

      const updatedMap = new Map(
        response.orders.map(o => [String(o.id), o.status])
      );
      
      this.downloaded = this.downloaded || [];

      this.orders = this.orders.filter(order => {
        if (updatedMap.has(String(order.id))) {
          order.status = updatedMap.get(String(order.id)); // 1
          this.downloaded.push(order);
          return false; // remove from pending
        }
        return true;
      });

      this.elements.forEach(item => {
        const newStatus = updatedMap.get(String(item.data.id));

        if (newStatus) {
          item.data.status = newStatus;

          // update class
          item.ele.classList.remove('pending', 'checked', 'scanned');
          item.ele.classList.add('downloaded');
          item.ele.querySelector('.js-status').innerHTML = 'Downloduar';
        }
      });

      console.log(this.orders, this.downloaded,this.elements);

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

      // console.log(e.dataTransfer.files);
      
    })

    this.dropArea.addEventListener('drop',async (e) => {
      e.preventDefault();
      console.log(e.target.files);
      const file = e.dataTransfer.files[0];

      if (!file) return;

      let uploadResponse = await this.uploadExcel(file);

      if(uploadResponse.ids.length == 0) return;
      if(this.downloaded.length == 0) return;
       
      let response = await this.updateStatuses(uploadResponse.ids,'checked');
      console.log(response);
      
      if(!response.success)return;

      const updatedMap = new Map(
        response.orders.map(o => [String(o.id), o.status])
      );
      
      this.checked = this.checked || [];

      this.downloaded = this.downloaded.filter(order => {
        if (updatedMap.has(String(order.id))) {
          order.status = updatedMap.get(String(order.id)); // 1
          this.checked.push(order);
          return false; // remove from pending
        }
        return true;
      });

      this.elements.forEach(item => {
        const newStatus = updatedMap.get(String(item.data.id));

        if (newStatus) {
          item.data.status = newStatus;

          // update class
          item.ele.classList.remove('pending', 'downloaded', 'scanned');
          item.ele.classList.add('checked');
          item.ele.querySelector('.js-status').innerHTML = 'U Pranua';
        }
      });

    });

    this.fileUpload.addEventListener('click',(e)=>{
      // e.preventDefault();

    })

    this.fileUpload.addEventListener('change', async (e) => {
      console.log(e.target.files);
      const file = e.target.files[0];

      if (!file) return;

      let uploadResponse = await this.uploadExcel(file);

      if(uploadResponse.ids.length == 0) return;
      if(this.downloaded.length == 0) return;
       
      let response = await this.updateStatuses(uploadResponse.ids,'checked');
      console.log(response);
      
      if(!response.success)return;

      const updatedMap = new Map(
        response.orders.map(o => [String(o.id), o.status])
      );
      
      this.checked = this.checked || [];

      this.downloaded = this.downloaded.filter(order => {
        if (updatedMap.has(String(order.id))) {
          order.status = updatedMap.get(String(order.id)); // 1
          this.checked.push(order);
          return false; // remove from pending
        }
        return true;
      });

      this.elements.forEach(item => {
        const newStatus = updatedMap.get(String(item.data.id));

        if (newStatus) {
          item.data.status = newStatus;

          // update class
          item.ele.classList.remove('pending', 'downloaded', 'scanned');
          item.ele.classList.add('checked');
          item.ele.querySelector('.js-status').innerHTML = 'U Pranua';
        }
      });
      
    });

    this.barcodeScanner.addEventListener('keydown',async (e)=>{
      if (e.key === 'Enter') {

        const value = Number(String(e.target.value).replace('ORD100', ''));

        let result = await this.updateStatuses([value],'scanned');
        this.scannOrder(`${value}`);
        e.target.value = '';
      }
    })

    this.radioButton.addEventListener('click', async (e)=>{

      paramsURL.set('page', '1');
      url.search = paramsURL.toString();
      window.history.pushState({}, '', url);

      if(!this.radioState){
        this.radioState = true;
        this.radioButton.classList.add('clicked');
        await this.fetchDoneOrders ();
        this.orders = [];
        this.downloaded = [];
        this.checked = [];
        this.scanned = [];
        this.buildOrders();
        // this.buildPagination();
      }else{
        this.radioState = false;
        this.radioButton.classList.remove('clicked');

        await this.fetchOrders();
        this.buildOrders();
        // this.buildPagination();
      }

    })

    this.markAllButton.addEventListener('click', async (e)=>{
      this.allOrders.forEach(async order=>{
        console.log(order);

        let data = await fetch(`/orders/${order.id}/done`, {
          method: 'PUT'
        });
        let response = await data.json();

        if(response.success){
          const element = document.querySelector(`[data-id="${order.id}"]`);
          element.remove();
        }
      })

    })
  }

  async updateStatuses(array,status) {
    const orderIds = Array.isArray(array) && typeof array[0] === 'object'
    ? array.map(item => item.id)
    : array;
    

    let response =  await fetch('/orders/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ids: orderIds,
        status: status,
      })
    });

    let data = await response.json();
    return data;
  }

  async downloadExcel(){

    const ids = this.orders.map(o => o.id);

    const res = await fetch('/orders/export', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(this.orders)
      // body: JSON.stringify({ ids })
    });

    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);

    const disposition = res.headers.get('Content-Disposition');

    let filename = 'orders.xlsx';

    if (disposition) {
      const match = disposition.match(/filename="?([^"]+)"?/);
      if (match) {
        filename = match[1];
      }
    }

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    window.URL.revokeObjectURL(url);
  }

  async downloadOrdersExel(){
    // console.log('getting exel on orders done');
    const res = await fetch(`/orders/done/export?${paramsURL}`);
    // let data = await res.json();
    // console.log(data);

    // return;

    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);

    const disposition = res.headers.get('Content-Disposition');

    let filename = 'orders.xlsx';

    if (disposition) {
      const match = disposition.match(/filename="?([^"]+)"?/);
      if (match) {
        filename = match[1];
      }
    }

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    window.URL.revokeObjectURL(url);
  }

  async uploadExcel(file){
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/orders/import-ids', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    // console.log(data.ids);
    return data;
  }

  async scannOrder(id){
    console.log(id);
    
    const targetId = Number(id);

    let data = await fetch(`/orders/${id}/done`, {
      method: 'PUT'
    });
    let response = await data.json();

    if(response.success){
      const element = document.querySelector(`[data-id="${targetId}"]`);
      element.remove();
    }
    
  }

  createFilters(type,data){
    //if there are no objects ====================================================================================================================
    if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
      console.log('No filter data available');
      return;
    }
    
    
    // console.log(!data || typeof data !== 'object' || Object.keys(data).length === 0);
    
    //if there are no objects ====================================================================================================================
    // if (!Array.isArray(data) || data.length === 0) {
    //   console.log('No filter data available');
    //   return;
    // }
    switch (type) {
      case 'names':
        if (!this.createFilter('Emri',data.names,this.filtersParent,type,this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'ids':
        if (!this.createFilter('Id',data.ids,this.filtersParent,type,this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'created_from':
        if (!this.createFilter('Origjina',data.created_from,this.filtersParent,type,this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'statuses':
        if (!this.createFilter('Statusi',data.statuses,this.filtersParent,type,this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'product_names':
        if (!this.createFilter('Emri i Produktit',data.product_names,this.filtersParent,type,this.fillerData,data)){
          return
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'colors':
        if (!Array.isArray(data.colors)) break;
        const colors = data.colors.map(item => item.color);
        if (!this.createFilter('Ngjyra',colors,this.filtersParent,'color_id',this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'sizes':
        if (!Array.isArray(data.sizes)) return;
        const sizes = data.sizes.map(item => item.size);
        if (!this.createFilter('Madhesia',sizes,this.filtersParent,'size_id',this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'amounts':
        if (!this.createFilter('Sasia',data.amounts,this.filtersParent,type,this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'returned':
        if (!this.createFilter('Kthime',['Kthime','E re'],this.filtersParent,'returned',this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      case 'dates':
        const uniqueDates = [
          ...new Set(
            data.dates.map(dateStr => {
              const d = new Date(dateStr);
              const day = String(d.getDate()).padStart(2, '0');
              const month = String(d.getMonth() + 1).padStart(2, '0');
              const year = d.getFullYear();
              return `${day}/${month}/${year}`;
            })
          )
        ];
        if (!this.createFilter('Data',uniqueDates,this.filtersParent,type,this.fillerData,data)){
          return;
        };
        this.filterCounter++;
        this.filterNotification.querySelector('.number').innerHTML = `${this.filterCounter}`;
        break;
      default:
        break;
    }    
  }

  createFilter(type,data,parent,engType,fillerData,allData){
    console.log(type,data,parent,engType,fillerData,allData);
    
    if(data == null) return false;
    console.log(data);
    
    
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
      // console.log(e.target);
      // console.log(e.target.parentElement.parentElement.parentElement.querySelector('.d-topmenu').querySelector('.selector'));
      let selector = e.target.parentElement.parentElement.parentElement.querySelector('.d-topmenu').querySelector('.selector')
      
      filters.forEach(ele=>{
        if(!regex.test(ele.value)){
          ele.html.classList.add('hide');
        }else{
          ele.html.classList.remove('hide');
        }
      })
    })

    searchInput.addEventListener('keydown',async (e)=>{
      if (e.key === "Enter") {
        selector.innerHTML = e.target.value;
        await this.getData(engType,e.target.value,fillerData,allData)
        // this.updateTable(engType,e.target.value,fillerData,allData);
        this.buildOrders();
        drop.classList.toggle('open');
      }
    })

    //if there are no objects ====================================================================================================================
    if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
      console.log('No filter data available');
      return;
    }
    //if there are no objects ====================================================================================================================
    data.forEach(element => {
      let ele = document.createElement('div');
      ele.className= 'd-dropmenu__category';
      ele.setAttribute('data-element',element)
      ele.innerHTML=`<p class="d-dropmenu__text">${element}</p>`;

      ele.addEventListener('click', async (e)=>{
        selector.innerHTML = element;
        selector.dataset.filter = element;
        await this.getData(engType,element,fillerData,allData)
        // this.updateTable(engType,element,fillerData,allData);
        this.buildOrders();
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

    return true;
  }

  async getData(name,filter,fillerData,allData){
    console.log(name);
    
    if (name === 'color_id') {
      const item = fillerData.colors.find(
        item => item.color === filter
      );

      paramsURL.set(name, item?.id || '');

    } else if (name === 'size_id') {

      const item = fillerData.sizes.find(
        item => item.size === filter
      );

      paramsURL.set(name, item?.id || '');

    } else if (name === 'dates') {

      const [day, month, year] = filter.split('/');

      const target =
        `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

      const result = allData.dates.find(
        d => d.slice(0, 10) === target
      );

      paramsURL.set(name, result || '');

    } else if (name == 'returned'){

      const valueMap = {
        'Kthime': true,
        'E re': false
      };

      console.log(filter,name);
      console.log(valueMap['Kthime']);

      paramsURL.set(name, valueMap[filter]);

    } else {

      paramsURL.set(name, filter);

    }

    paramsURL.set('page', 1);
    url.search = paramsURL.toString();
    window.history.pushState({}, '', url);


    if (!this.radioState) {
      await this.fetchOrders();
    } else {
      await this.fetchDoneOrders();
    }

    this.buildOrders();
    this.buildPagination();






    //  if(name == 'colors'||name == 'sizes'){
    //   let id = undefined;
      
    //   id = fillerData.colors.find(item => item.color == filter);
    //   if(id == undefined){
    //     id = fillerData.sizes.find(item => item.size == filter);
    //   }
    //   if(paramsURL.has(name)){
    //     if(id == undefined){
    //       id = {id:''}
    //     }
    //       paramsURL.set(name,id.id);
    //       paramsURL.set('page',1)
    //       url.search = paramsURL.toString();
    //       window.history.pushState({}, '', url);
    //   }else{
    //     if(id == undefined){
    //       id = {id:''}
    //     }
    //     paramsURL.append(name,id.id);
    //     paramsURL.set('page',1)
    //     url.search = paramsURL.toString();
    //     window.history.pushState({}, '', url);
    //   }
    // } else if (name == 'dates'){
    //   const input = filter;

    //   const [day, month, year] = input.split('/');

    //   // convert input → yyyy-mm-dd
    //   const target = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

    //   // find matches (ignore time part)
    //   // const result = allData.date_created.filter(d => d.slice(0, 10) === target);
    //   const result = allData.dates.filter(
    //     d => d.slice(0, 10) === target
    //   );

    //   // console.log(name,filter,fillerData,allData);
      
    //   if(paramsURL.has(name)){
    //     paramsURL.set(name,result[0]);
    //     paramsURL.set('page',1)
    //     url.search = paramsURL.toString();
    //     window.history.pushState({}, '', url);
    //   }else{
    //     paramsURL.append(name,result[0]);
    //     paramsURL.set('page',1)
    //     url.search = paramsURL.toString();
    //     window.history.pushState({}, '', url);
    //   }
    // }else{
    //   if(paramsURL.has(name)){
    //     paramsURL.set(name,filter);
    //     paramsURL.set('page',1)
    //     url.search = paramsURL.toString();
    //     window.history.pushState({}, '', url);
    //   }else{
    //     paramsURL.append(name,filter);
    //     paramsURL.set('page',1)
    //     url.search = paramsURL.toString();
    //     window.history.pushState({}, '', url);
    //   }
    // }

    // // fetchProducts();
    // if(!this.radioState){
    //   await this.fetchOrders();
    //   // this.buildPagination();
    // }else{
    //   await this.fetchDoneOrders();
    //   // this.buildPagination();
    // }

  }

  async removeFilter(name){
    // console.log(filter);
    if(paramsURL.has(name)){
      paramsURL.set(name,'');
      paramsURL.set('page',1)
      url.search = paramsURL.toString();
      window.history.pushState({}, '', url);
    }

    // fetchProducts();
    if(!this.radioState){
      await this.fetchOrders();
    }else{
      await this.fetchDoneOrders();
    }
    this.buildOrders();

    
    // this.buildTable(this.products);
  }

  async fetchOrders () {
    const res = await fetch(`/orders-inventory?${paramsURL}`);
    const data = await res.json();
    this.allOrders = data.orders;

    this.orders = data.orders.filter(order => order.status === 0);

    this.downloaded = data.orders.filter(order => order.status === 1);

    this.checked = data.orders.filter(order => order.status === 2);

    this.scanned = data.orders.filter(order => order.status === 3);

    console.log(this.orders,this.downloaded,this.checked,this.scanned);

    this.pagination = data.pagination;
    
    console.log(data);
    this.buildPagination();
  }

  async fetchDoneOrders () {
    const res = await fetch(`/orders-inventory-done?${paramsURL}`);
    const data = await res.json();
    this.allOrders = data.orders;
    // console.log(this.allOrders);
    
    

    this.scanned = data.orders.filter(order => order.status === 3);

    this.returned = data.orders.filter(order => order.status === 4);

    this.pagination = data.pagination;
    this.buildPagination();
  }

  async getFilterData (object) {
    try {
      const response = await fetch(`/orders/${object}`);

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      let data = await response.json();
      
      return data;
    } catch (error) {
      console.error('Error fetching products:', error);
    }

  }

  async getDoneFilterData (object) {
    try {
      const response = await fetch(`/orders-done/${object}`);

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      let data = await response.json();
      
      return data;
    } catch (error) {
      console.error('Error fetching products:', error);
    }

  }

  buildOrders() {
    console.log(this.radioState);

    
    this.orderParent.innerHTML = '';

    for (const order of this.allOrders){
      let firstItem = order.orders[0];
      if(firstItem == undefined){
        continue;
      }
      let ele = document.createElement('div');
      ele.className = `d-orders__order ${order.status==0?'Default':order.status==1?'downloaded':order.status==2?'checked':order.status==3?'scanned':'returned'}`;
      ele.setAttribute('data-id',order.id);
      
      const price = parseFloat(firstItem.price);
      const discountPercent = parseFloat(firstItem.discount);

      const discountedPrice = Math.round(price - (price * discountPercent / 100));
      

      const totalPrice = order.orders.reduce((sum, item) => {
        const price = Number(item.price);
        const quantity = Number(item.quantity);
        const discount = Number(item.discount);

        const itemTotal = quantity * price;
        const discounted = itemTotal - (itemTotal * discount / 100);

        return sum + discounted;
      }, 0);


      ele.innerHTML = `
        <div class="mark-button" ${this.radioState? "data-return='return'":"data-mark='mark'"}>
          <span>${this.radioState?'Rimbursim':'Perfundo'}</span>
        </div>

        <div class="main-order">

          <div class="main-order__left-wraper">
            <div class="main-order__image-parent">
              <div class="image">
                <img src="${firstItem.img1}" alt="" class="img">
              </div>
              <div class="order-id">
                <p class="id">ORD100${order.id}</p>
              </div>
            </div>
            <div class="main-order__info-parent">
              <div class="product-name">
                <p class="name">Product-name: <span>${firstItem.product_name}</span></p>
              </div>
              <div class="order-stats">
                <p class="color">${firstItem.color}</p>
                <p class="size">${firstItem.size}</p>
                <p class="discount">${firstItem.discount}%</p>
                <p class="quantity">${firstItem.quantity}x</p>
              </div>
              <div class="order-credentials">
                <div class="line"></div>
                <div class="user-name">Emri: <span>${order.username}</span></div>
                <div class="user-address">Adressa: <span>${order.address}</span></div>
                <div class="user-number">Telefoni: <span>${order.phone}</span></div>
                <div class="user-email">Email: <span>${order.email}</span></div>
              </div>
            </div>
          </div>

          <div class="main-order__right-wraper">
            <div class="main-order__price-parent">
              <p class="total-price">${totalPrice}.00 Lek</p>
              <div class="single-price">${(discountedPrice*firstItem.quantity).toFixed(2)} Lek</div>
            </div>
            <div class="main-order__status-parent">
              <div class="status-wraper">
                <p class="status-name">Status:</p>
                <p class="status js-status">${order.status==0?'Krijuar':order.status==1?'Downloduar':order.status==2?'U Pranua':order.status==3?'Skanuar':'I Kthyer'}</p>
              </div>
              <div class="origin-wraper">
                <p class="origin-name">Lloji:</p>
                <p class="origin">${order.returned?'Kthyer':'E re'}</p>
              </div>
              <div class="date-wraper">
                <p class="date-name">Data:</p>
                <p class="date">${new Date(order.date_created).toLocaleDateString("en-GB")}</p>
              </div>
            </div>
          </div>
        </div>
      `;

      

      ele.addEventListener('click',async (e)=>{
        console.log(e.target.hasAttribute('data-mark'),e.target.hasAttribute('data-return'));
        console.log(order.id);
        // return
        

        if(e.target.hasAttribute('data-mark')){
          console.log(order.id);

          let data = await fetch(`/orders/${order.id}/done`, {
            method: 'PUT'
          });
          let response = await data.json();

          if(response.success){
            ele.remove();
          }
          return;
        }
        //refund function
        if(e.target.hasAttribute('data-return')){
          console.log(order.status == 4);
          
          if(order.status == 4){
            return;
          }
          order.status = 4;
          
          // console.log(order.id,e.currentTarget);
          let element = e.currentTarget;

          let response =  await fetch('/orders-add/status', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              ids: [order.id],
              status: 'returned',
            })
          });

          const result = await response.json();
          
          element.classList.remove(
            'pending',
            'downloaded',
            'checked',
            'returned'
          );
          element.classList.add('returned');
          element.querySelector('.js-status').innerHTML = 'Kthyer';
          return;
        }
      });

      for (let i = 1; i < order.orders.length; i++) {
        let product = order.orders[i];
        
        let child = document.createElement('div');
        child.className = 'second-order';
        let line = document.createElement('div');
        line.className = 'order-line';

        const price_child = parseFloat(product.price);
        const discountPercent_child = parseFloat(product.discount);

        const discountedPrice_child = Math.round(price_child - (price_child * discountPercent_child / 100));

        child.innerHTML = `
          <div class="second-order__left-wraper">
            <div class="second-order__image-parent">
              <div class="image">
                <img src="${product.img1}" alt="" class="img">
              </div>
            </div>
            <div class="second-order__info-parent">
              <div class="product-name">
                <p class="name">Product-name: <span>${product.product_name}</span></p>
              </div>
              <div class="order-stats">
                <p class="color">${product.color}</p>
                <p class="size">${product.size}</p>
                <p class="discount">${product.discount}%</p>
                <p class="quantity">${product.quantity}x</p>
              </div>
            </div>
          </div>
          <div class="second-order__right-wraper">
            <div class="second-order__price-parent">
              <p class="total-price">${discountedPrice_child.toFixed(2)*Number(product.quantity)} Lek</p>
            </div>
          </div>
        `;

        ele.appendChild(line);
        ele.appendChild(child);
      }

      this.elements.push({ele:ele,data:order});

      this.orderParent.appendChild(ele);

    }

  }

  buildPagination(){
    this.paginationParent.innerHTML = ``;

    let leftPagination = document.createElement('div');
    leftPagination.className = `button direction selected ${this.pagination.hasPrevPage?'':'none'}`;
    leftPagination.innerHTML = `<svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M20.7012 6.24965L11.9512 14.9997L20.7012 23.7497L19.3753 25.0755L9.29952 14.9997L19.3753 4.92383L20.7012 6.24965Z" fill="white"/>
    </svg>`;

    leftPagination.addEventListener('click',(e)=>{
      paramsURL.set('page', `${this.pagination.page-1}`);
      this.scrollDom.scrollIntoView({
        behavior: "smooth",
        block: "start"
      })
      url.search = paramsURL.toString();
      window.history.pushState({}, '', url);

      if(!this.radioState){
        this.fetchOrders();
      }else{
        this.fetchDoneOrders();
      }
      setTimeout(() => {
        this.buildOrders();
        // this.buildPagination();
      }, 400);
    })

    this.paginationParent.appendChild(leftPagination);

    let rightPagination = document.createElement('div');
    rightPagination.className = `button direction selected ${this.pagination.hasNextPage?'':'none'}`;
    rightPagination.innerHTML = `<svg class="icon" width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M9.29883 23.7503L18.0488 15.0003L9.29883 6.25035L10.6247 4.92452L20.7005 15.0003L10.6247 25.0762L9.29883 23.7503Z" fill="white"/>
    </svg>`;

    rightPagination.addEventListener('click',async (e)=>{
      paramsURL.set('page', `${this.pagination.page+1}`);
      this.scrollDom.scrollIntoView({
        behavior: "smooth",
        block: "start"
      })

      url.search = paramsURL.toString();
      window.history.pushState({}, '', url);

      if(!this.radioState){
        await this.fetchOrders();
      }else{
        await this.fetchDoneOrders();
      }
      setTimeout(() => {
        this.buildOrders();
        // this.buildPagination();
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
      console.log(this.pagination.page,i);
      
      page.className = `button ${this.pagination.page==i?'selected':''}`;
      page.innerHTML = `<span class="text">${i}</span>`;

      page.addEventListener('click',(e)=>{
        if(i != Number(paramsURL.get('page'))){
          paramsURL.set('page', `${i}`);

          url.search = paramsURL.toString();
          window.history.pushState({}, '', url);

          if(!this.radioState){
            this.fetchOrders();
          }else{
            this.fetchDoneOrders();
          }

          setTimeout(() => {
            this.buildOrders();
            // this.buildPagination();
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

const orders = new Orders();
orders.eventListeners();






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
  await orders.fetchOrders();
  orders.fillerData = await getFillerData();

  await orders.buildOrders();

  orders.buildPagination();

  getAuthUser();
})();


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