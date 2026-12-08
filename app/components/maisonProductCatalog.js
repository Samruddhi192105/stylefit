const CDN =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";

const productSheet =
  "https://images.higgs.ai/?default=1&output=webp&url=" +
  encodeURIComponent(
    CDN + "hf_20261113_132845_faa91ba1-ab25-49d9-8de1-44b84b0d65f7.png"
  ) +
  "&w=1000&q=88";

export const maisonProducts = [
  {key:"t1",category:"Tops",store:"NORRA",name:"Off-shoulder top",price:29.90,col:0,row:0,tags:["minimal","soft"]},
  {key:"t2",category:"Tops",store:"MERIDIAN",name:"Ribbed turtleneck",price:34.90,col:1,row:0,tags:["minimal","sharp"]},
  {key:"t3",category:"Tops",store:"Lune&Co",name:"Cropped knit cardigan",price:45,col:2,row:0,tags:["romantic","wine"]},
  {key:"k1",category:"Bottoms",store:"MERIDIAN",name:"Pleated mini skirt",price:49.99,col:0,row:1,tags:["minimal","sharp"]},
  {key:"k2",category:"Bottoms",store:"NORRA",name:"Denim mini skirt",price:39.90,col:1,row:1,tags:["casual"]},
  {key:"k3",category:"Bottoms",store:"ODE STUDIO",name:"Bouclé tweed skirt",price:59,col:2,row:1,tags:["romantic","soft"]},
  {key:"s1",category:"Shoes",store:"NORRA",name:"Leather knee boots",price:129,col:0,row:2,tags:["minimal","sharp"]},
  {key:"s2",category:"Shoes",store:"ODE STUDIO",name:"Leather sneakers",price:89,col:1,row:2,tags:["casual"]},
  {key:"s3",category:"Shoes",store:"Lune&Co",name:"Wine knee boots",price:139,col:2,row:2,tags:["romantic","wine"]},
  {key:"g1",category:"Bags",store:"ODE STUDIO",name:"Buckle shoulder bag",price:189,col:0,row:3,tags:["minimal","sharp"]},
  {key:"g2",category:"Bags",store:"Lune&Co",name:"Quilted mini bag",price:159,col:1,row:3,tags:["romantic","soft"]},
  {key:"g3",category:"Bags",store:"MERIDIAN",name:"Wine top-handle bag",price:175,col:2,row:3,tags:["romantic","wine"]},
];

export function productTileStyle(product) {
  const x = [44, 610, 1177][product.col];
  const y = [42, 611, 1180, 1749][product.row];
  const xPosition = (x / (1744 - 523)) * 100;
  const yPosition = ((y + (537 - 400) / 2) / (2336 - 400)) * 100;

  return {
    backgroundImage: `url("${productSheet}")`,
    backgroundSize: "333.46% 584%",
    backgroundPosition: `${xPosition}% ${yPosition}%`,
  };
}
