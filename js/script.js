// script.js

const robes = {
  robe2: {
    title: "Robe Rose",
    price: "1500 DA",
    desc: "Robe douce et élégante pour vos événements.",
    img: "images/ROBE/img2.jpg"
  },
  robe3: {
    title: "Robe Luxe",
    price: "4000 DA",
    desc: "Robe haut de gamme au style raffiné.",
    img: "images/ROBE/img3.jpg"
  },
  robe4: {
    title: "Robe 4",
    price: "5000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG4.jpg"
  },
  robe5: {
    title: "Robe 5",
    price: "2000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG5.jpg"
  },
  robe6: {
    title: "Robe 6",
    price: "2000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG6.jpg"
  },
  robe7: {
    title: "Robe 7",
    price: "100000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG7.jpg"
  },
  robe8: {
    title: "Robe 8",
    price: "4000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG8.jpg"
  },
 
  robe10: {
    title: "Robe 10",
    price: "6000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG10.jpg"
  },
  robe11: {
    title: "Robe 11",
    price: "2000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG11.jpg"
  },
  robe12: {
    title: "Robe 12",
    price: "4000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG12.jpg"
  },
  robe13: {
    title: "Robe 13",
    price: "2000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG13.jpg"
  },
  robe14: {
    title: "Robe 14",
    price: "4000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG14.jpg"
  },
  robe16: {
    title: "Robe 16",
    price: "2500 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG16.jpg"
  },
 
  robe18: {
    title: "Robe 18",
    price: "2000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG18.jpg"
  },
  robe19: {
    title: "Robe 19",
    price: "8000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG19.jpg"
  },
  robe20: {
    title: "Robe 20",
    price: "2000 DA",
    desc: "Robe élégante pour une occasion spéciale.",
    img: "images/ROBE/IMG20.jpg"
  }
};

function goToRobe(id) {
  localStorage.setItem("selectedRobe", id);
  window.location.href = "robe.html";
}

function goToLocation() {
  window.location.href = "location.html";
}

function loadRobeDetails() {
  if (!window.location.pathname.includes("robe.html")) {
    return;
  }

  const id = localStorage.getItem("selectedRobe");
  const robe = robes[id];

  const robeTitle = document.getElementById("robeTitle");
  const robeDesc = document.getElementById("robeDesc");
  const robePrice = document.getElementById("robePrice");
  const robeImg = document.getElementById("robeImg");

  if (!robeTitle || !robeDesc || !robePrice || !robeImg) {
    return;
  }

  if (!id || !robe) {
    robeTitle.textContent = "Robe introuvable";
    robeDesc.textContent = "Aucune robe sélectionnée.";
    robePrice.textContent = "";
    robeImg.src = "";
    robeImg.alt = "Robe introuvable";
    return;
  }

  robeTitle.textContent = robe.title;
  robeDesc.textContent = robe.desc;
  robePrice.textContent = robe.price;
  robeImg.src = robe.img;
  robeImg.alt = robe.title;
  document.title = `${robe.title} - Swanéa by YSH`;
}

document.addEventListener("DOMContentLoaded", loadRobeDetails);
const section = document.querySelector(".description-site");
const ball = document.querySelector(".ball-container");
const text = document.querySelector(".description-text");

const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if(entry.isIntersecting){

            // On remet les animations à zéro
            ball.classList.remove("animate");
            text.classList.remove("animate");

            // Force le navigateur à recalculer
            void ball.offsetWidth;

            // Relance les animations
            ball.classList.add("animate");
            text.classList.add("animate");
        }

    });

},{
    threshold:0.5
});

observer.observe(section);