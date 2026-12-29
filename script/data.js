// Shop settings, menu items and photo sources
"use strict";
// Shop settings: change these to suit your shop. Rates are fractions (0.05 = 5%).
const CONFIG = { currency: "₹", taxRate: 0, discountRate: 0 };
// Photos: put your own URL or path per item id here to replace the Wikipedia photo.
const IMAGE_URLS = {};

// id, name, category, price, description
const ITEMS = [
 ["espresso","Espresso","Coffee",120,"A short, syrupy double shot with a hazel crema."],
 ["choc-chip","Classic Chocolate Chip","Cookie",90,"Brown butter dough with dark chocolate puddles."],
 ["cortado","Cortado","Coffee",150,"Espresso cut with an equal pour of warm milk."],
 ["double-fudge","Double Fudge","Cookie",110,"Cocoa dough, chocolate chunks and a soft middle."],
 ["flat-white","Flat White","Coffee",180,"Ristretto shots under thin, velvety microfoam."],
 ["oat-raisin","Oatmeal Raisin","Cookie",80,"Chewy oats, plump raisins and cinnamon."],
 ["cappuccino","Cappuccino","Coffee",170,"Equal parts espresso, steamed milk and foam."],
 ["macadamia","White Choc Macadamia","Cookie",130,"Buttery nuts and creamy white chocolate."],
 ["americano","Americano","Coffee",140,"Espresso lengthened with hot water."],
 ["peanut","Peanut Butter","Cookie",95,"Crumbly, salty-sweet, fork-pressed."],
 ["cold-brew","Cold Brew","Coffee",200,"Steeped for 18 hours, smooth over ice."],
 ["snickerdoodle","Snickerdoodle","Cookie",85,"Soft sugar cookie rolled in cinnamon."],
 ["mocha","Mocha","Coffee",210,"Espresso, dark chocolate and steamed milk."],
 ["matcha","Matcha Shortbread","Cookie",120,"Crisp butter shortbread with green tea."],
 ["macchiato","Caramel Macchiato","Coffee",230,"Vanilla milk marked with espresso and caramel."],
 ["red-velvet","Red Velvet","Cookie",125,"Cocoa-kissed crumb with white chocolate."],
 ["vanilla-latte","Vanilla Latte","Coffee",210,"A mellow latte with real vanilla syrup."],
 ["biscotti","Espresso Biscotti","Cookie",100,"Twice-baked and made for dunking."],
 ["breve","Hazelnut Breve","Coffee",240,"Espresso with steamed half-and-half and hazelnut."],
 ["salted-caramel","Salted Caramel Cookie","Cookie",135,"Gooey caramel centre and flaky sea salt."]
].map(([id,name,cat,price,desc], i) => ({id,name,cat,price,desc,i}));

// Wikipedia article whose lead photo illustrates each item
const WIKI = {espresso:"Espresso","choc-chip":"Chocolate chip cookie",cortado:"Cortado","double-fudge":"Chocolate brownie","flat-white":"Flat white","oat-raisin":"Oatmeal raisin cookie",cappuccino:"Cappuccino",macadamia:"Macadamia",americano:"Caffè Americano",peanut:"Peanut butter cookie","cold-brew":"Cold brew coffee",snickerdoodle:"Snickerdoodle",mocha:"Caffè mocha",matcha:"Matcha",macchiato:"Latte macchiato","red-velvet":"Red velvet cake","vanilla-latte":"Latte",biscotti:"Biscotti",breve:"Caffè latte","salted-caramel":"Cookie"};
