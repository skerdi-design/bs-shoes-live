const scroller = document.querySelector(".scroller");
const images = document.querySelectorAll('.scroller .image');

let index = 0;


// console.dir(scroller,images);

// setInterval(() => {
//   index++;
// //   track.style.transition = "transform 0.5s ease";
// //   track.style.transform = `translateX(-${index * 300}px)`;
//   scroller.style.transition = "transform 1.2s ease";
//   scroller.style.transform = `translateX(-${index * 100}vw)`;


//   if (index === images.length - 1) {
//     setTimeout(() => {
//       scroller.style.transition = "none";
//       scroller.style.transform = `translateX(0)`;
//       index = 0;
//     }, 1200);
//   }
// }, 5000);



const splide = new Splide('#slide1',{
  // type:'loop',
  perPage:3,
  // type:'slide',
  arrows: false,
  pagination: false,
  perMove: 3,
  gap: '10vw',
  // drag: 'free',
  // snap: false,
  // perMove: 0.1,
  // gap: '0.5rem',
  // flickPower: 500,
  breakpoints: {
    1100: {
      perPage: 5,
      gap: '8px',
      drag: true,
    },
    1024: {
      perPage: 4,
      gap: '8px',
      drag: true,
    },
    768: {
      perPage: 2,
      gap: '4px',
      drag: true,
    },
    4000: {
        perPage: 6,
        gap: '12px',
        drag: false,
    },
  },
})
// console.log(splide);

// splide.mount();

let bar = document.querySelector( '.my-slider-progress-bar');

splide.on( 'mounted move', function () {
    var end  = splide.Components.Controller.getEnd() + 1;
    var rate = Math.min( ( splide.index + 1 ) / end, 1 );
    bar.style.width = String( 100 * rate ) + '%';
});

splide.mount();