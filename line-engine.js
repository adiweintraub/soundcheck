// Soundcheck Line Lab — extracted pure geometry, preset and animation functions.
// The original lab file is not modified. No external libraries or music.
// Pattern preview internals are provided only to keep the original renderer intact.
(function(){
"use strict";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,fmt=n=>Math.round(n*1000)/1000,pi=Math.PI,TAU=2*pi;
let pPreview=null;
const source=[{"x":0.22462,"lo":47.67881,"hi":57.47072,"w":0.44924,"tx":25.70723,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":3.45899,"lo":33.79553,"hi":71.37132,"w":0.44924,"tx":27.58316,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":6.69435,"lo":26.88624,"hi":78.26817,"w":0.44924,"tx":29.45967,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":9.92774,"lo":21.81788,"hi":83.32834,"w":0.44924,"tx":31.33504,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":13.1631,"lo":17.77156,"hi":87.37209,"w":0.44924,"tx":33.21155,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":16.3975,"lo":14.42453,"hi":90.72137,"w":0.44924,"tx":35.0875,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":19.6328,"lo":11.60356,"hi":93.5478,"w":0.44924,"tx":36.96397,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":22.8662,"lo":9.20769,"hi":95.95057,"w":0.44924,"tx":38.83935,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":26.1006,"lo":7.16683,"hi":97.99791,"w":0.44924,"tx":40.7153,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":32.6592,"lo":27.48676,"hi":77.67523,"w":0.44924,"tx":44.51929,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":39.2188,"lo":18.05222,"hi":87.10941,"w":0.44924,"tx":48.32385,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":45.7774,"lo":11.72067,"hi":93.44037,"w":0.44924,"tx":52.12784,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":52.3359,"lo":7.17834,"hi":97.98208,"w":0.44924,"tx":55.93177,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":58.8945,"lo":3.92893,"hi":101.23093,"w":0.44924,"tx":60.8975,"tlo":48.76418,"thi":61.5502,"tw":0.44924,"keep":true},{"x":65.4531,"lo":1.72864,"hi":103.43077,"w":0.44924,"tx":63.1221,"tlo":48.76418,"thi":61.5502,"tw":0.89848,"keep":true},{"x":72.0137,"lo":0.44392,"hi":104.7152,"w":0.44924,"tx":68.27923,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":78.5723,"lo":0.00099,"hi":105.15801,"w":0.44924,"tx":72.08322,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":91.6895,"lo":18.15392,"hi":87.01019,"w":0.44924,"tx":97.54938,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":104.807,"lo":7.23174,"hi":97.93118,"w":0.44924,"tx":105.6416,"tlo":43.5132,"thi":61.55,"tw":0.44924,"keep":true},{"x":117.926,"lo":1.75185,"hi":103.40901,"w":0.44924,"tx":107.8662,"tlo":43.5132,"thi":61.55,"tw":0.89848,"keep":true},{"x":131.043,"lo":0.00149,"hi":105.15755,"w":0.44924,"tx":139.16706,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":144.16,"lo":1.55111,"hi":103.6072,"w":0.44924,"tx":150.386,"tlo":42.9905,"thi":61.5499,"tw":0.44924,"keep":true},{"x":157.278,"lo":6.78128,"hi":98.37712,"w":0.44924,"tx":152.61,"tlo":42.9905,"thi":61.5499,"tw":0.89848,"keep":true},{"x":170.396,"lo":17.27703,"hi":87.88203,"w":0.44924,"tx":162.92588,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false},{"x":183.515,"lo":45.34326,"hi":59.81687,"w":0.44924,"tx":170.5349,"tlo":52.58,"thi":52.58,"tw":0.2965,"keep":false}], glyphs=[["M29.0406 61.7757 C26.9349 61.7757 25.2554 61.2576 24.002 60.2215 C22.7654 59.1853 22.0384 57.7064 21.8212 55.7845 L23.8266 55.7845 C24.0104 57.1716 24.5368 58.2161 25.4058 58.918 C26.2748 59.6199 27.4781 59.9708 29.0155 59.9708 C30.319 59.9708 31.2967 59.7285 31.9484 59.2438 C32.6169 58.7425 32.9511 58.0155 32.9511 57.063 C32.9511 56.2441 32.7255 55.5923 32.2743 55.1077 C31.8231 54.6231 31.1212 54.222 30.1686 53.9045 L27.1355 52.8516 C25.598 52.3168 24.4616 51.6734 23.7263 50.9214 C22.991 50.1527 22.6233 49.1834 22.6233 48.0136 C22.6233 47.0443 22.8656 46.2087 23.3503 45.5068 C23.8349 44.7882 24.5201 44.2284 25.4058 43.8273 C26.2915 43.4262 27.3193 43.2257 28.4891 43.2257 C30.294 43.2257 31.7395 43.702 32.8258 44.6545 C33.9121 45.5904 34.5387 46.9273 34.7059 48.6653 L32.7005 48.6653 C32.4832 47.412 32.032 46.4928 31.3468 45.9079 C30.6784 45.323 29.7091 45.0306 28.439 45.0306 C27.2357 45.0306 26.2999 45.2729 25.6314 45.7575 C24.963 46.2422 24.6287 46.9273 24.6287 47.813 C24.6287 48.5651 24.8627 49.1667 25.3306 49.6179 C25.7985 50.0691 26.5255 50.4619 27.5115 50.7961 L30.7452 51.9241 C32.149 52.4088 33.2018 53.0689 33.9037 53.9045 C34.6056 54.7233 34.9565 55.7678 34.9565 57.0379 C34.9565 58.5419 34.4385 59.7118 33.4024 60.5473 C32.3829 61.3662 30.929 61.7757 29.0406 61.7757 Z","M25.21945 61.7756 C23.11377 61.7756 21.43425 61.2575 20.18087 60.2214 C18.94421 59.1853 18.21725 57.7063 18 55.7844 L20.0054 55.7844 C20.18923 57.1715 20.71565 58.216 21.58466 58.9179 C22.45366 59.6198 23.6569 59.9707 25.19438 59.9707 C26.49789 59.9707 27.47552 59.7284 28.1273 59.2438 C28.7957 58.7424 29.13 58.0154 29.13 57.0629 C29.13 56.244 28.9044 55.5922 28.4532 55.1076 C28.0019 54.623 27.30005 54.2219 26.34748 53.9044 L23.31431 52.85153 C21.77684 52.31676 20.64044 51.67336 19.90513 50.92133 C19.16982 50.1526 18.80216 49.18332 18.80216 48.0135 C18.80216 47.04422 19.04448 46.20864 19.52912 45.50675 C20.01376 44.78815 20.69894 44.22831 21.58466 43.82723 C22.47037 43.42615 23.49814 43.22561 24.66796 43.22561 C26.47282 43.22561 27.91838 43.70189 29.0046 44.65446 C30.0909 45.59031 30.7176 46.92724 30.8847 48.66526 L28.8793 48.66526 C28.6621 47.41188 28.2108 46.49274 27.52566 45.90783 C26.85719 45.32292 25.88791 45.03047 24.61783 45.03047 C23.41458 45.03047 22.47873 45.27279 21.81026 45.75743 C21.1418 46.24206 20.80756 46.92724 20.80756 47.81296 C20.80756 48.56499 21.04153 49.16661 21.50945 49.61782 C21.97738 50.06904 22.70434 50.46176 23.69033 50.796 L26.92404 51.92404 C28.3278 52.40867 29.3807 53.0688 30.0825 53.9044 C30.7844 54.7232 31.1354 55.7677 31.1354 57.0378 C31.1354 58.5419 30.6173 59.7117 29.5812 60.5473 C28.5618 61.3661 27.10786 61.7756 25.21945 61.7756 Z"],["M43.2901 61.8007 C42.0367 61.8007 40.9338 61.5083 39.9812 60.9234 C39.0286 60.3385 38.285 59.5446 37.7502 58.5419 C37.2321 57.5225 36.9731 56.3778 36.9731 55.1077 C36.9731 53.8209 37.2405 52.6845 37.7753 51.6985 C38.31 50.7125 39.0454 49.9354 39.9812 49.3672 C40.9338 48.799 42.0367 48.5149 43.2901 48.5149 C44.5602 48.5149 45.6632 48.799 46.599 49.3672 C47.5516 49.9354 48.2869 50.7125 48.805 51.6985 C49.3397 52.6845 49.6071 53.8209 49.6071 55.1077 C49.6071 56.3778 49.3397 57.5225 48.805 58.5419 C48.2869 59.5446 47.5516 60.3385 46.599 60.9234 C45.6632 61.5083 44.5602 61.8007 43.2901 61.8007 Z M43.2901 60.0961 C44.1591 60.0961 44.9112 59.8872 45.5462 59.4694 C46.1812 59.0349 46.6742 58.4417 47.0252 57.6897 C47.3761 56.9376 47.5516 56.0686 47.5516 55.0826 C47.5516 53.612 47.1589 52.4338 46.3734 51.5481 C45.6047 50.6624 44.5769 50.2195 43.2901 50.2195 C42.02 50.2195 40.9923 50.6624 40.2068 51.5481 C39.4214 52.4338 39.0286 53.612 39.0286 55.0826 C39.0286 56.0686 39.2041 56.9376 39.5551 57.6897 C39.906 58.4417 40.399 59.0349 41.034 59.4694 C41.6858 59.8872 42.4378 60.0961 43.2901 60.0961 Z","M39.4518 61.8007 C38.1984 61.8007 37.0954 61.5082 36.1429 60.9233 C35.1903 60.3384 34.4466 59.5446 33.9119 58.5419 C33.3938 57.5225 33.1348 56.3778 33.1348 55.1077 C33.1348 53.8209 33.4022 52.68448 33.9369 51.69849 C34.4717 50.7125 35.207 49.93541 36.1429 49.36721 C37.0954 48.79901 38.1984 48.51491 39.4518 48.51491 C40.7219 48.51491 41.8248 48.79901 42.7607 49.36721 C43.7133 49.93541 44.4486 50.7125 44.9666 51.69849 C45.5014 52.68448 45.7688 53.8209 45.7688 55.1077 C45.7688 56.3778 45.5014 57.5225 44.9666 58.5419 C44.4486 59.5446 43.7133 60.3384 42.7607 60.9233 C41.8248 61.5082 40.7219 61.8007 39.4518 61.8007 Z M39.4518 60.0961 C40.3208 60.0961 41.0728 59.8872 41.7079 59.4694 C42.3429 59.0349 42.8359 58.4417 43.1868 57.6896 C43.5378 56.9376 43.7133 56.0686 43.7133 55.0826 C43.7133 53.612 43.3205 52.4338 42.5351 51.54808 C41.7663 50.66236 40.7386 50.21951 39.4518 50.21951 C38.1817 50.21951 37.1539 50.66236 36.3685 51.54808 C35.583 52.4338 35.1903 53.612 35.1903 55.0826 C35.1903 56.0686 35.3658 56.9376 35.7167 57.6896 C36.0677 58.4417 36.5607 59.0349 37.1957 59.4694 C37.8475 59.8872 38.5995 60.0961 39.4518 60.0961 Z"],["M56.7761 61.8007 C55.9405 61.8007 55.1968 61.6336 54.545 61.2994 C53.8933 60.9484 53.3836 60.4638 53.0159 59.8455 C52.6483 59.2104 52.4644 58.4835 52.4644 57.6646 L52.4644 48.7656 L54.4698 48.7656 L54.4698 57.1382 C54.4698 58.1074 54.7038 58.8344 55.1717 59.319 C55.6564 59.8037 56.3415 60.046 57.2273 60.046 C58.0294 60.046 58.7397 59.8622 59.358 59.4945 C59.9763 59.1269 60.461 58.6171 60.8119 57.9654 C61.1796 57.2969 61.3634 56.5365 61.3634 55.6842 L61.6893 58.7174 C61.2715 59.67 60.6197 60.422 59.734 60.9735 C58.8483 61.525 57.8623 61.8007 56.7761 61.8007 Z M61.4887 61.55 L61.4887 58.5419 L61.3634 58.5419 L61.3634 48.7656 L63.3688 48.7656 L63.3688 61.55 L61.4887 61.55 Z","M52.0802 61.8008 C51.2446 61.8008 50.5009 61.6336 49.8492 61.2994 C49.1974 60.9485 48.6877 60.4638 48.32 59.8455 C47.9524 59.2104 47.7686 58.4835 47.7686 57.6646 L47.7686 48.76565 L49.774 48.76565 L49.774 57.1382 C49.774 58.1075 50.0079 58.8344 50.4758 59.3191 C50.9605 59.8037 51.6457 60.046 52.5314 60.046 C53.3335 60.046 54.0438 59.8622 54.6621 59.4945 C55.2805 59.1269 55.7651 58.6172 56.116 57.9654 C56.4837 57.297 56.6675 56.5366 56.6675 55.6843 L56.9934 58.7175 C56.5756 59.67 55.9239 60.422 55.0381 60.9735 C54.1524 61.525 53.1664 61.8008 52.0802 61.8008 Z M56.7929 61.5501 L56.7929 58.542 L56.6675 58.542 L56.6675 48.76565 L58.6729 48.76565 L58.6729 61.5501 L56.7929 61.5501 Z"],["M67.3763 61.55 L67.3763 48.7656 L69.2563 48.7656 L69.2563 51.7737 L69.3817 51.7737 L69.3817 61.55 L67.3763 61.55 Z M76.5259 61.55 L76.5259 53.1775 C76.5259 52.2082 76.2836 51.4813 75.799 50.9966 C75.3143 50.512 74.5957 50.2697 73.6432 50.2697 C72.8076 50.2697 72.0639 50.4535 71.4122 50.8212 C70.7771 51.1888 70.2758 51.6985 69.9081 52.3503 C69.5572 53.002 69.3817 53.7624 69.3817 54.6314 L69.0558 51.5982 C69.4903 50.6457 70.1504 49.8937 71.0361 49.3422 C71.9386 48.7907 72.958 48.5149 74.0944 48.5149 C75.4313 48.5149 76.5009 48.8993 77.303 49.668 C78.1219 50.4201 78.5313 51.4144 78.5313 52.6511 L78.5313 61.55 L76.5259 61.55 Z","M64.6729 61.55 L64.6729 48.76559 L66.5529 48.76559 L66.5529 51.77369 L66.6783 51.77369 L66.6783 61.55 L64.6729 61.55 Z M73.8225 61.55 L73.8225 53.1775 C73.8225 52.2082 73.5802 51.48124 73.0955 50.9966 C72.6109 50.51196 71.8923 50.26964 70.9397 50.26964 C70.1041 50.26964 69.3605 50.45347 68.7087 50.82113 C68.0737 51.18878 67.5723 51.69849 67.2047 52.35024 C66.8537 53.002 66.6783 53.7624 66.6783 54.6314 L66.3524 51.59822 C66.7869 50.64565 67.447 49.89363 68.3327 49.34214 C69.2351 48.79066 70.2545 48.51491 71.3909 48.51491 C72.7279 48.51491 73.7974 48.89928 74.5996 49.66802 C75.4185 50.42005 75.8279 51.41439 75.8279 52.65105 L75.8279 61.55 L73.8225 61.55 Z"],["M91.6826 61.55 L91.6826 58.567 L91.9332 58.6422 C91.6157 59.6115 91.0308 60.3802 90.1785 60.9484 C89.3429 61.5166 88.3402 61.8007 87.1704 61.8007 C86.0173 61.8007 85.0062 61.525 84.1372 60.9735 C83.285 60.422 82.6165 59.6533 82.1318 58.6673 C81.6639 57.6813 81.43 56.5282 81.43 55.208 C81.43 53.871 81.6723 52.7012 82.1569 51.6985 C82.6415 50.6958 83.3184 49.9187 84.1874 49.3672 C85.0564 48.8157 86.0758 48.54 87.2456 48.54 C88.4489 48.54 89.4599 48.8325 90.2788 49.4174 C91.0977 50.0023 91.6575 50.8295 91.9583 51.8991 L91.5572 51.9492 L91.5572 43.5014 L93.5626 43.5014 L93.5626 61.55 L91.6826 61.55 Z M87.5464 60.046 C88.8332 60.046 89.8359 59.6115 90.5545 58.7425 C91.2898 57.8568 91.6575 56.6535 91.6575 55.1328 C91.6575 53.6454 91.2898 52.4673 90.5545 51.5982 C89.8192 50.7292 88.8165 50.2947 87.5464 50.2947 C86.2763 50.2947 85.282 50.7292 84.5634 51.5982 C83.8448 52.4673 83.4855 53.6705 83.4855 55.208 C83.4855 56.712 83.8448 57.8985 84.5634 58.7676 C85.282 59.6199 86.2763 60.046 87.5464 60.046 Z","M88.0807 61.5503 L88.0807 58.5673 L88.3314 58.6425 C88.0139 59.6118 87.429 60.3805 86.5767 60.9487 C85.7411 61.5169 84.7384 61.801 83.5686 61.801 C82.4155 61.801 81.4044 61.5253 80.5354 60.9738 C79.6831 60.4223 79.0147 59.6536 78.53 58.6676 C78.0621 57.6816 77.8281 56.5285 77.8281 55.2083 C77.8281 53.8713 78.0704 52.70151 78.5551 51.69881 C79.0397 50.69611 79.7165 49.91901 80.5856 49.36753 C81.4546 48.81604 82.474 48.5403 83.6438 48.5403 C84.847 48.5403 85.8581 48.83276 86.677 49.41766 C87.4958 50.00257 88.0557 50.8298 88.3565 51.89935 L87.9554 51.94948 L87.9554 43.50173 L89.9608 43.50173 L89.9608 61.5503 L88.0807 61.5503 Z M83.9446 60.0463 C85.2314 60.0463 86.2341 59.6118 86.9527 58.7428 C87.688 57.8571 88.0557 56.6538 88.0557 55.1331 C88.0557 53.6457 87.688 52.46755 86.9527 51.59854 C86.2174 50.72953 85.2147 50.29503 83.9446 50.29503 C82.6745 50.29503 81.6802 50.72953 80.9616 51.59854 C80.243 52.46755 79.8837 53.6708 79.8837 55.2083 C79.8837 56.7123 80.243 57.8988 80.9616 58.7678 C81.6802 59.6201 82.6745 60.0463 83.9446 60.0463 Z"],["M102.648 61.8007 C101.478 61.8007 100.434 61.5166 99.5148 60.9484 C98.6124 60.3635 97.8938 59.5697 97.359 58.567 C96.8409 57.5476 96.5819 56.3945 96.5819 55.1077 C96.5819 53.8209 96.8409 52.6845 97.359 51.6985 C97.8938 50.7125 98.6124 49.9354 99.5148 49.3672 C100.434 48.799 101.47 48.5149 102.623 48.5149 C103.576 48.5149 104.428 48.6988 105.18 49.0664 C105.949 49.4341 106.575 49.9605 107.06 50.6457 C107.561 51.3141 107.879 52.0996 108.013 53.002 L106.158 53.002 C105.991 52.1832 105.606 51.5147 105.005 50.9966 C104.403 50.4786 103.626 50.2195 102.673 50.2195 C101.854 50.2195 101.144 50.4201 100.543 50.8212 C99.9409 51.2222 99.473 51.7904 99.1388 52.5257 C98.8046 53.2611 98.6374 54.1217 98.6374 55.1077 C98.6374 56.0937 98.8046 56.9627 99.1388 57.7147 C99.473 58.4667 99.9409 59.0517 100.543 59.4694 C101.161 59.8872 101.879 60.0961 102.698 60.0961 C103.618 60.0961 104.386 59.8455 105.005 59.3441 C105.623 58.826 106.016 58.1576 106.183 57.3387 L108.038 57.3387 C107.887 58.2244 107.553 59.0099 107.035 59.6951 C106.534 60.3635 105.907 60.8816 105.155 61.2492 C104.403 61.6169 103.567 61.8007 102.648 61.8007 Z","M98.0273 61.8007 C96.8575 61.8007 95.813 61.5166 94.8938 60.9484 C93.9914 60.3635 93.2728 59.5697 92.738 58.567 C92.22 57.5476 91.9609 56.3945 91.9609 55.1077 C91.9609 53.8209 92.22 52.68448 92.738 51.69849 C93.2728 50.7125 93.9914 49.93541 94.8938 49.36721 C95.813 48.79901 96.8491 48.51491 98.0022 48.51491 C98.9548 48.51491 99.8071 48.69874 100.5591 49.0664 C101.3278 49.43406 101.9545 49.96047 102.4392 50.64565 C102.9405 51.31412 103.258 52.09957 103.3917 53.002 L101.5367 53.002 C101.3696 52.18313 100.9852 51.51466 100.3836 50.9966 C99.782 50.47854 99.0049 50.21951 98.0523 50.21951 C97.2335 50.21951 96.5232 50.42005 95.9216 50.82113 C95.32 51.22221 94.8521 51.7904 94.5178 52.52572 C94.1836 53.261 94.0165 54.1217 94.0165 55.1077 C94.0165 56.0937 94.1836 56.9627 94.5178 57.7147 C94.8521 58.4667 95.32 59.0516 95.9216 59.4694 C96.5399 59.8872 97.2585 60.0961 98.0774 60.0961 C98.9966 60.0961 99.7653 59.8454 100.3836 59.3441 C101.002 58.826 101.3947 58.1576 101.5618 57.3387 L103.4168 57.3387 C103.2664 58.2244 102.9322 59.0098 102.4141 59.695 C101.9127 60.3635 101.2861 60.8816 100.534 61.2492 C99.782 61.6169 98.9464 61.8007 98.0273 61.8007 Z"],["M110.951 61.55 L110.951 43.5014 L112.956 43.5014 L112.956 61.55 L110.951 61.55 Z M120.1 61.55 L120.1 53.1775 C120.1 52.2082 119.858 51.4813 119.373 50.9966 C118.889 50.512 118.17 50.2697 117.218 50.2697 C116.382 50.2697 115.638 50.4535 114.987 50.8212 C114.352 51.1888 113.85 51.6985 113.482 52.3503 C113.132 53.002 112.956 53.7624 112.956 54.6314 L112.63 51.5982 C113.065 50.6457 113.725 49.8937 114.611 49.3422 C115.513 48.7907 116.532 48.5149 117.669 48.5149 C119.006 48.5149 120.075 48.8993 120.877 49.668 C121.696 50.4201 122.106 51.4144 122.106 52.6511 L122.106 61.55 L120.1 61.55 Z","M109.417 61.5503 L109.417 43.50173 L111.4224 43.50173 L111.4224 61.5503 L109.417 61.5503 Z M118.567 61.5503 L118.567 53.1778 C118.567 52.20851 118.324 51.48156 117.8397 50.99692 C117.355 50.51228 116.6364 50.26996 115.6839 50.26996 C114.8483 50.26996 114.1046 50.45379 113.4529 50.82144 C112.8178 51.1891 112.3165 51.69881 111.9488 52.35056 C111.5979 53.0023 111.4224 53.7627 111.4224 54.6317 L111.0965 51.59854 C111.531 50.64597 112.1911 49.89395 113.0768 49.34246 C113.9793 48.79098 114.9987 48.51523 116.1351 48.51523 C117.472 48.51523 118.542 48.8996 119.344 49.66834 C120.163 50.42036 120.572 51.41471 120.572 52.65137 L120.572 61.5503 L118.567 61.5503 Z"],["M131.196 61.8007 C129.976 61.8007 128.898 61.5166 127.962 60.9484 C127.026 60.3635 126.291 59.5697 125.756 58.567 C125.222 57.5643 124.954 56.4112 124.954 55.1077 C124.954 53.8042 125.213 52.6594 125.731 51.6734 C126.266 50.6707 127.01 49.8937 127.962 49.3422 C128.915 48.7907 130.009 48.5149 131.246 48.5149 C132.433 48.5149 133.46 48.774 134.329 49.292 C135.215 49.8101 135.892 50.5371 136.36 51.4729 C136.845 52.4088 137.087 53.5117 137.087 54.7818 C137.087 54.9489 137.079 55.1077 137.062 55.2581 C137.062 55.4085 137.045 55.5756 137.012 55.7595 L126.458 55.7595 L126.458 54.0799 L135.783 54.0799 L135.132 55.0074 C135.132 53.47 134.789 52.2918 134.104 51.4729 C133.435 50.6373 132.483 50.2195 131.246 50.2195 C129.976 50.2195 128.948 50.6624 128.163 51.5481 C127.394 52.4171 127.01 53.5953 127.01 55.0826 C127.01 56.6034 127.394 57.8233 128.163 58.7425 C128.948 59.6449 129.993 60.0961 131.296 60.0961 C132.115 60.0961 132.834 59.9207 133.452 59.5697 C134.07 59.2021 134.522 58.684 134.806 58.0155 L136.711 58.0155 C136.293 59.1853 135.591 60.1128 134.605 60.798 C133.636 61.4665 132.5 61.8007 131.196 61.8007 Z","M128.814 61.8007 C127.594 61.8007 126.516 61.5166 125.58 60.9484 C124.645 60.3635 123.909 59.5697 123.374 58.567 C122.84 57.5643 122.572 56.4112 122.572 55.1077 C122.572 53.8042 122.831 52.65941 123.349 51.67342 C123.884 50.67072 124.628 49.89363 125.58 49.34214 C126.533 48.79066 127.628 48.51491 128.864 48.51491 C130.051 48.51491 131.079 48.77394 131.948 49.29201 C132.833 49.81007 133.51 50.53703 133.978 51.47288 C134.463 52.40874 134.705 53.5117 134.705 54.7818 C134.705 54.9489 134.697 55.1077 134.68 55.2581 C134.68 55.4085 134.663 55.5756 134.63 55.7594 L124.076 55.7594 L124.076 54.0799 L133.401 54.0799 L132.75 55.0074 C132.75 53.4699 132.407 52.29175 131.722 51.47288 C131.053 50.6373 130.101 50.21951 128.864 50.21951 C127.594 50.21951 126.566 50.66236 125.781 51.54808 C125.012 52.41709 124.628 53.5953 124.628 55.0826 C124.628 56.6034 125.012 57.8233 125.781 58.7425 C126.566 59.6449 127.611 60.0961 128.914 60.0961 C129.733 60.0961 130.452 59.9206 131.07 59.5697 C131.688 59.202 132.14 58.684 132.424 58.0155 L134.329 58.0155 C133.911 59.1853 133.209 60.1128 132.223 60.798 C131.254 61.4665 130.118 61.8007 128.814 61.8007 Z"],["M145.17 61.8007 C144 61.8007 142.956 61.5166 142.037 60.9484 C141.134 60.3635 140.416 59.5697 139.881 58.567 C139.363 57.5476 139.104 56.3945 139.104 55.1077 C139.104 53.8209 139.363 52.6845 139.881 51.6985 C140.416 50.7125 141.134 49.9354 142.037 49.3672 C142.956 48.799 143.992 48.5149 145.145 48.5149 C146.097 48.5149 146.95 48.6988 147.702 49.0664 C148.471 49.4341 149.097 49.9605 149.582 50.6457 C150.083 51.3141 150.401 52.0996 150.534 53.002 L148.679 53.002 C148.512 52.1832 148.128 51.5147 147.526 50.9966 C146.925 50.4786 146.148 50.2195 145.195 50.2195 C144.376 50.2195 143.666 50.4201 143.064 50.8212 C142.463 51.2222 141.995 51.7904 141.661 52.5257 C141.326 53.2611 141.159 54.1217 141.159 55.1077 C141.159 56.0937 141.326 56.9627 141.661 57.7147 C141.995 58.4667 142.463 59.0517 143.064 59.4694 C143.683 59.8872 144.401 60.0961 145.22 60.0961 C146.139 60.0961 146.908 59.8455 147.526 59.3441 C148.145 58.826 148.537 58.1576 148.705 57.3387 L150.56 57.3387 C150.409 58.2244 150.075 59.0099 149.557 59.6951 C149.055 60.3635 148.429 60.8816 147.677 61.2492 C146.925 61.6169 146.089 61.8007 145.17 61.8007 Z","M142.771 61.8007 C141.602 61.8007 140.557 61.5166 139.638 60.9484 C138.736 60.3635 138.017 59.5697 137.482 58.567 C136.964 57.5476 136.705 56.3945 136.705 55.1077 C136.705 53.8209 136.964 52.68448 137.482 51.69849 C138.017 50.7125 138.736 49.93541 139.638 49.36721 C140.557 48.79901 141.593 48.51491 142.746 48.51491 C143.699 48.51491 144.551 48.69874 145.303 49.0664 C146.072 49.43406 146.699 49.96047 147.183 50.64565 C147.685 51.31412 148.002 52.09957 148.136 53.002 L146.281 53.002 C146.114 52.18313 145.729 51.51466 145.128 50.9966 C144.526 50.47854 143.749 50.21951 142.796 50.21951 C141.978 50.21951 141.267 50.42005 140.666 50.82113 C140.064 51.22221 139.596 51.7904 139.262 52.52572 C138.928 53.261 138.761 54.1217 138.761 55.1077 C138.761 56.0937 138.928 56.9627 139.262 57.7147 C139.596 58.4667 140.064 59.0516 140.666 59.4694 C141.284 59.8872 142.003 60.0961 142.822 60.0961 C143.741 60.0961 144.509 59.8454 145.128 59.3441 C145.746 58.826 146.139 58.1576 146.306 57.3387 L148.161 57.3387 C148.011 58.2244 147.676 59.0098 147.158 59.695 C146.657 60.3635 146.03 60.8816 145.278 61.2492 C144.526 61.6169 143.691 61.8007 142.771 61.8007 Z"],["M153.472 61.55 L153.472 43.0001 L155.478 43.0001 L155.478 61.55 L153.472 61.55 Z M161.82 61.55 L155.027 54.9072 L161.569 48.7656 L164.327 48.7656 L156.982 55.4837 L157.107 54.3055 L164.577 61.55 L161.82 61.55 Z","M154.161 61.55 L154.161 43.00002 L156.167 43.00002 L156.167 61.55 L154.161 61.55 Z M162.509 61.55 L155.715 54.9071 L162.258 48.76555 L165.015 48.76555 L157.671 55.4836 L157.796 54.3055 L165.266 61.55 L162.509 61.55 Z"]];
const bounds={square:[1000,1000],landscape:[1200,900],wide:[1280,720],portrait:[900,1200],fourfive:[800,1000],tall:[720,1280]};
function frameBounds(s){return s.artboard==='free'?[s.frameW,s.frameH]:bounds[s.artboard]||bounds.square;}
const defaults={count:25,converge:0,spread:100,length:100,weight:100,contrast:0,amp:0,phase:0,frequency:2,detune:.65,spacing:'harmony',variation:65,seed:1706,copies:1,gap:7,decay:72,delay:45,mode:'tuning',wordmark:false,invert:true,artboard:'square',frameW:1000,frameH:1000,orientation:'vertical',motion:'phase',speed:.8,loop:true,echoIntensity:65,echoKind:null,echoClock:0,audioBands:null};
const echoMotions=['delayed','pulse','elastic'];
function random(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function sampleLine(t){const f=clamp(t,0,1)*24,i=Math.min(23,Math.floor(f)),v=f-i;let a=source[i],b=source[i+1],s={};for(const k of ['x','lo','hi','w','tx','tlo','thi','tw'])s[k]=lerp(a[k],b[k],v);return s;}
function chordAt(x){const q=x<26.3?52.58:x<78.88?78.88:131.45;const h=Math.sqrt(Math.max(0,52.58**2-(x-q)**2));return [52.58-h,52.58+h];}
const survivors=source.map((v,i)=>({...v,i})).filter(v=>v.keep);
function lineField(s){const N=s.count,arr=[],rand=random(s.seed),gaps=Array.from({length:N-1},(_,i)=>s.spacing==='irregular'?lerp(1,.35+rand()*2.1,s.variation/100):s.spacing==='progressive'?Math.exp((i/(N-2)-.5)*2.2*s.variation/100):1),sum=gaps.reduce((a,b)=>a+b,0);let acc=0;const target=new Map();for(const v of survivors){let i=Math.round(v.i/24*(N-1));while(target.has(i)&&i<N-1)i++;while(target.has(i)&&i>0)i--;target.set(i,v);}
 for(let i=0;i<N;i++){let t=i/(N-1),base=sampleLine(t);let exact=N===25&&s.spacing==='harmony';if(exact)base={...source[i]};else {const x=s.spacing==='harmony'?base.x:lerp(source[0].x,source[24].x,acc/sum),ch=chordAt(x);base.x=x;base.lo=ch[0];base.hi=ch[1];}if(!exact){let v=target.get(i);if(v){base.tx=v.tx;base.tlo=v.tlo;base.thi=v.thi;base.tw=v.tw;base.keep=true;}else{base.tx=sampleLine(t).tx;base.tlo=base.thi=52.58;base.tw=.2965;base.keep=false;}}arr.push(base);acc+=gaps[i]||0;}return arr;}
function signal(s,u,phi){const k=TAU*s.frequency,theta=k*u+phi;switch(s.mode){case 'sound':return measuredSignal(s.audioBands,u);case 'reflection':return -Math.sin(k*(1-u)+phi);case 'inversion':return -Math.sin(theta);case 'resonance':return Math.sin(k*u)*Math.cos(phi);case 'interference':return (Math.sin(theta)+Math.sin(TAU*(s.frequency+s.detune)*u+phi+TAU*.18))/2;case 'feedback':{let v=0,norm=0,d=s.decay/100,lag=s.delay*pi/180;for(let j=0;j<6;j++){let a=d**j;v+=a*Math.sin(theta-j*lag);norm+=a;}return v/norm;}default:return Math.sin(theta);}}
/* All effects are periodic and keep the base vertical chords as their source. */
function echoMotionOffset(s,u,c){
 const kind=s.echoKind,I=s.echoIntensity/100;if(!echoMotions.includes(kind)||I===0)return [0,0,1,1];
 const t=TAU*s.echoClock/4,lag=s.delay*pi/180,atten=(s.decay/100)**c,dist=s.gap/100*184;
 if(kind==='delayed'){
  // Longitudinal compression/rarefaction: integrate a positive periodic spacing field.
  // Normalization pins the two ends, so line order and the overall width stay stable.
  const k=TAU*s.frequency,phase=-t+c*lag+s.phase*pi/180,depth=.88*I*atten;
  const p=clamp(u,0,1),integral=v=>v+depth*(Math.sin(k*v+phase)-Math.sin(phase))/k;
  const mapped=integral(p)/integral(1),span=(source[24].x-source[0].x)*s.spread/100;
  const shift=span*(mapped-p),density=Math.cos(k*p+phase);
  return [shift,0,1,1-.24*I*atten*(s.contrast/100)*density];
 }
 if(kind==='pulse'){
  // A compact packet passing through the field, with a decaying after-image.
  const a=t-TAU*u-c*lag,p=Math.pow((1+Math.cos(a))/2,5),push=Math.sin(a)*p;
  return [I*atten*(12+dist*.8)*push,I*atten*11*p,1+I*atten*.65*p,1+I*atten*.60*p];
 }
 // Uneven compression and release; the left and right sides move differently.
 const a=t-c*lag-u*pi*.55,stretch=Math.sin(a),bias=Math.sin(t*2-c*lag+TAU*u);
 return [I*atten*((u-.5)*45*stretch+dist*.65*Math.sin(a+.5)+4*bias),I*atten*3*bias,1+I*atten*.12*stretch,1+I*atten*.15*stretch];
}
function geometry(s){const [w,h]=frameBounds(s),vertical=s.orientation==='vertical',cx=w/2,cy=h/2;let fit=vertical?Math.min(w*.73,h*1.02)/184:Math.min(h*.73,w*1.02)/184;const t=s.converge/100,A=s.amp/100;const field=lineField(s),result=[];let n=0;for(let c=s.copies-1;c>=0;c--){const fade=(s.decay/100)**c,copyShift=(c-(s.copies-1)/2)*s.gap/100*184*(1-t),phi=(s.phase-c*s.delay)*pi/180;for(let i=0;i<field.length;i++){const l=field[i],u=(l.x-source[0].x)/(source[24].x-source[0].x),v=signal(s,u,phi),v2=signal(s,u+.075,phi);const motion=echoMotionOffset(s,u,c);const sourceX=92+(l.x-92)*s.spread/100+copyShift+motion[0];const mid=(l.lo+l.hi)/2;let center=52.58+(mid-52.58)*s.length/100+(['resonance','sound'].includes(s.mode)?0:v*24*A*fade)+motion[1];let len=(l.hi-l.lo)*s.length/100*(1+(s.mode==='resonance'?v:v2)*.72*A*fade)*fade*motion[2];let x=lerp(sourceX,l.tx,t),lo=lerp(center-len/2,l.tlo,t),hi=lerp(center+len/2,l.thi,t);const weightFactor=1+(s.contrast/100)*(.8*v2);let weight=lerp(l.w*s.weight/100*weightFactor*(.65+.35*fade)*motion[3],l.tw,t);let opacity=fade*(l.keep?1:1-t*t);if(c>0)opacity*=1-t;if(hi-lo<.005||opacity<.005||weight<.004)continue;result.push({x,lo,hi,weight,opacity});n++;}}
 const extentX=Math.max(s.wordmark?92:1,...result.map(l=>Math.abs(l.x-92)+l.weight/2)),extentY=Math.max(s.wordmark?52.58:1,...result.map(l=>Math.max(Math.abs(l.lo-52.58),Math.abs(l.hi-52.58))+l.weight/2));
 fit=Math.min(fit,(vertical?w:h)*.46/extentX,(vertical?h:w)*.46/extentY);
 return {w,h,cx,cy,fit,vertical,t,result,n};}
function motionState(b,t){const cycle=TAU*t/4,q=(1-Math.cos(cycle))/2,s={...b,echoKind:null,echoClock:0};if(echoMotions.includes(b.motion)){s.echoKind=b.motion;s.echoClock=((t%4)+4)%4;}switch(b.motion){case 'phase':s.phase=((b.phase+t*75+180)%360+360)%360-180;break;case 'converge':s.converge=lerp(b.converge,100,q);break;case 'breath':s.amp=b.amp*q;s.phase=((b.phase+180*Math.sin(cycle)+180)%360+360)%360-180;break;case 'echo':s.gap=b.gap*q;break;case 'weight':s.weight=lerp(Math.max(35,b.weight*.5),Math.min(450,b.weight*2.6),q);break;}return s;}
function measuredSignal(bands,u){
 if(!bands||bands.length!==48)return 0;
 const p=clamp(u,0,1)*47,i=Math.min(46,Math.floor(p));
 return lerp(bands[i],bands[i+1],p-i);
}
const pDefaults={module:'signal',treatment:'scan',axis:'vertical',rule:'mirror',fit:'bleed',columns:4,rows:8,gutter:5,scale:100,stroke:.55,ribs:25,echoes:4,phase:0,depth:34,frequency:2,seed:1942,fg:'var(--magentic)',bg:'#210216',speed:.7,motion:'radialScale'};
const pSourceGroups={signal:[0,25],dense:[0,9],mid:[9,17],open:[17,25]};
const pIsSignal=p=>p.rule!=='radial'&&Object.hasOwn(pSourceGroups,p.module);
const PP=[
 ['Signal repeat',{module:'signal',rule:'repeat',columns:4,rows:8,gutter:4,stroke:.55,fg:'#210216',bg:'var(--magentic)'}],
 ['Signal reflection',{module:'signal',rule:'mirror',columns:4,rows:8,gutter:0,stroke:.65}],
 ['Signal offset',{module:'signal',rule:'offset',columns:4,rows:8,gutter:3,stroke:.55,fg:'#210216',bg:'#ffffff'}],
 ['Dense rhythm',{module:'dense',rule:'mirror',columns:14,rows:4,gutter:0,stroke:1.15}],
 ['Mid rhythm',{module:'mid',rule:'offset',columns:8,rows:4,gutter:0,stroke:1.0,fg:'#210216',bg:'var(--magentic)'}],
 ['Open rhythm',{module:'open',rule:'mirror',columns:6,rows:6,gutter:0,stroke:1.0,fg:'#210216',bg:'#ffffff'}],
 ['Radial scan',{module:'quarter',treatment:'scan',rule:'radial',columns:7,rows:7,gutter:0,depth:20,ribs:12,stroke:1.15,fg:'#210216',bg:'var(--magentic)'}],
 ['Radial outline',{module:'quarter',treatment:'outline',rule:'radial',columns:7,rows:7,gutter:0,scale:100,depth:40,stroke:1.05,fg:'var(--magentic)',bg:'#210216'}],
 ['Contour',{module:'quarter',treatment:'arc',rule:'mirror',columns:8,rows:8,gutter:0,stroke:1.4,depth:40,fg:'#210216',bg:'var(--magentic)'}],
 ['Resonance',{module:'pair',treatment:'echo',rule:'wave',columns:6,rows:6,gutter:0,depth:35,frequency:1.5,echoes:5,stroke:.9,fg:'#210216',bg:'var(--magentic)'}],
 ['Harmony study',{module:'quarter',treatment:'fill',rule:'mirror',columns:8,rows:8,gutter:0,depth:40,fg:'var(--magentic)',bg:'#210216'}]
];
const PEPS=1e-8,PDIR=[[1,0],[0,1],[-1,0],[0,-1]];
const pn=v=>String(Math.round(v*1e8)/1e8);
const pk=(x,y)=>pn(x)+','+pn(y);
const mod4=n=>((n%4)+4)%4;
function pAngle(x,y){return x===1?0:y===1?1:x===-1?2:3;}
function pVector(x,y,q,fx=false,fy=false){
 if(q===1)[x,y]=[-y,x];else if(q===2)[x,y]=[-x,-y];else if(q===3)[x,y]=[y,-x];
 return [fx?-x:x,fy?-y:y];
}
function pSector(kind,rot,fx,fy,x,y,size){
 const base=kind==='pair'?[
  {cx:0,cy:0,r:.5,start:0,span:1,pair:true},
  {cx:1,cy:1,r:.5,start:2,span:1,pair:true}
 ]:kind==='quarter'?[{cx:0,cy:0,r:1,start:0,span:1}]:
 kind==='half'?[{cx:.5,cy:.25,r:.5,start:0,span:2}]:
 [{cx:.5,cy:.5,r:.5,start:0,span:4}];
 return base.map(q=>{
  const [a,b]=pVector(q.cx-.5,q.cy-.5,rot,fx,fy);
  const reflected=fx!==fy;
  const [vx,vy]=pVector(...PDIR[mod4(q.start+(reflected?q.span:0))],rot,fx,fy);
  return {cx:x+(.5+a)*size,cy:y+(.5+b)*size,r:q.r*size,start:pAngle(vx,vy),span:q.span,pair:!!q.pair,size};
 });
}
function pAt(s,a,r=s.r){const [x,y]=PDIR[mod4(a)];return [s.cx+x*r,s.cy+y*r];}
function pBounds(s){
 if(s.span===4)return [s.cx-s.r,s.cy-s.r,s.cx+s.r,s.cy+s.r];
 const pts=[[s.cx,s.cy]];
 for(let t=0;t<=s.span;t++)pts.push(pAt(s,s.start+t));
 return [Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
}
function pGrid(p,w,h,clock=null){
 const radial=p.rule==='radial',mc=Math.floor(p.columns/2),mr=Math.floor(p.rows/2);
 const unitsX=p.columns+(radial?1:0),unitsY=p.rows+(radial?1:0);
 const time=clock===null?0:clock;
 const phase=p.phase*Math.PI/180+(clock!==null&&p.motion==='phase'?time*TAU/5:0);
 const pulsePhase=phase;
 // The pulse alters the spacing of the entire grid, not individual tiles.
 // Joined construction is a hard geometric constraint, not an animation setting.
 const joined=p.gutter===0&&p.scale===100;
 const pulse=joined?1:1-(p.depth/100)*.40*(1-Math.cos(pulsePhase))/2;
 const coverage=clamp(p.scale/100*(1-p.gutter/100)*pulse,.15,1);
 let gap=(1-coverage)/coverage;
 const stroke=p.treatment==='fill'?0:p.stroke/100;
 // Positive gaps are actual separations; zero remains the joinable case.
 if(gap>PEPS){gap=Math.max(gap,stroke+.002);}
 // Snap the gap to the common chord lattice. Every tile then starts at
 // a whole number of pitches, including the two-unit radial axes.
 if(p.treatment==='scan'&&gap>PEPS){
  gap=Math.max(1,Math.round(gap*p.ribs))/p.ribs;
 }
 if(gap<PEPS)gap=0;
 const spanX=unitsX+gap*p.columns,spanY=unitsY+gap*p.rows;
 const unit=p.fit==='bleed'?Math.max(w/spanX,h/spanY):Math.min(w/spanX,h/spanY);
 return {radial,mc,mr,phase,stroke,gap,joined,spanX,spanY,unit,dx:(w-unit*spanX)/2,dy:(h-unit*spanY)/2,
  alpha:1};
}
function pLayout(p,w,h,clock=null){
 const g=pGrid(p,w,h,clock),rand=random(p.seed),tiles=[];
 for(let row=0;row<p.rows;row++)for(let col=0;col<p.columns;col++){
  const x=g.gap/2+col*(1+g.gap)+(g.radial&&col>g.mc?1:0);
  const y=g.gap/2+row*(1+g.gap)+(g.radial&&row>g.mr?1:0);
  const cw=g.radial&&col===g.mc?2:1,ch=g.radial&&row===g.mr?2:1;
  const u=(col+.5)/p.columns,v=(row+.5)/p.rows;
  const osc=Math.sin(TAU*p.frequency*(u*.7+v*.3)+g.phase);
  let rot=0,fx=false,fy=false,module=p.module;
  switch(p.rule){
   case 'radial':
    if(col===g.mc&&row===g.mr){module='circle';}
    else if(col===g.mc){module='half';rot=row<g.mr?2:0;}
    else if(row===g.mr){module='half';rot=col<g.mc?1:3;}
    else {module='quarter';rot=2;fx=col>g.mc;fy=row>g.mr;}
    break;
   case 'mirror':rot=1;fx=col>=p.columns/2;fy=row>=p.rows/2;break;
   case 'alternate':rot=mod4(col%2+(row%2)*2);break;
   case 'wave':rot=mod4(Math.floor((osc+1)*1.999)+row);break;
   case 'sequence':rot=mod4(Math.floor((col+row)*p.frequency/2+g.phase/(Math.PI/2)));break;
   case 'random':rot=Math.floor(rand()*4);break;
  }
  const size=g.radial&&module!=='quarter'?2:1;
  const ix=x+(cw-size)/2,iy=y+(ch-size)/2;
  const sectors=pSector(module,rot,fx,fy,ix,iy,size);
  const horizontal=p.axis==='horizontal'||(p.axis==='module'&&rot%2===1);
  tiles.push({row,col,x,y,cw,ch,module,rot,fx,fy,horizontal,sectors});
 }
 return {...g,tiles};
}
function pLineCollector(){
 const groups=new Map();
 return {
  add(x1,y1,x2,y2){
   const vertical=Math.abs(x1-x2)<PEPS,horizontal=Math.abs(y1-y2)<PEPS;
   if(!vertical&&!horizontal)throw Error('Non-orthogonal construction line');
   const pos=vertical?(x1+x2)/2:(y1+y2)/2,lo=Math.min(vertical?y1:x1,vertical?y2:x2),hi=Math.max(vertical?y1:x1,vertical?y2:x2);
   if(hi-lo<PEPS)return;
   const key=(vertical?'v:':'h:')+pn(pos);
   if(!groups.has(key))groups.set(key,{vertical,pos,intervals:[]});
   groups.get(key).intervals.push([lo,hi]);
  },
  merged(){
   const out=[];
   for(const {vertical,pos,intervals} of groups.values()){
    intervals.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    let [a,b]=intervals[0];
    function flush(){out.push(vertical?[pos,a,pos,b]:[a,pos,b,pos]);}
    for(const [lo,hi] of intervals.slice(1)){if(lo<=b+PEPS)b=Math.max(b,hi);else{flush();a=lo;b=hi;}}
    flush();
   }
   return out;
  }
 };
}
function pChords(s,g,p,horizontal,lines){
 const [xl,yl,xh,yh]=pBounds(s),origin=g.gap/2;
 const lo=horizontal?yl:xl,hi=horizontal?yh:xh;
 // Chord centers are half a common pitch away from every grid edge.
 const first=Math.ceil((lo-origin)*p.ribs-.5-PEPS),last=Math.floor((hi-origin)*p.ribs-.5+PEPS);
 for(let i=first;i<=last;i++){
  const q=origin+(i+.5)/p.ribs;
  const d=q-(horizontal?s.cy:s.cx),rr=s.r*s.r-d*d;
  if(rr<=PEPS)continue;
  const span=Math.sqrt(rr);
  if(horizontal){const a=Math.max(xl,s.cx-span),b=Math.min(xh,s.cx+span);if(b-a>PEPS)lines.add(a,q,b,q);}
  else{const a=Math.max(yl,s.cy-span),b=Math.min(yh,s.cy+span);if(b-a>PEPS)lines.add(q,a,q,b);}
 }
}
function pArcEdges(s,r,arcs){
 // Split a full circle into two exact semicircles; never approximate with Béziers.
 const steps=s.span===4?[2,2]:[s.span];
 let a=s.start;
 for(const step of steps){
  const start=pAt(s,a,r),end=pAt(s,a+step,r);
  const tangentA=PDIR[mod4(a)][0]!==0?'v':'h',tangentB=PDIR[mod4(a+step)][0]!==0?'v':'h';
  arcs.push({a:start,b:end,r,span:step,ta:tangentA,tb:tangentB,cx:s.cx,cy:s.cy,angle:a*Math.PI/2});
  a+=step;
 }
}
function pArcCommands(s,r=s.r){
 const a=pAt(s,s.start,r),end=pAt(s,s.start+s.span,r);
 if(s.span===4){const mid=pAt(s,s.start+2,r);return 'M '+a.map(pn).join(' ')+' A '+pn(r)+' '+pn(r)+' 0 0 1 '+mid.map(pn).join(' ')+' A '+pn(r)+' '+pn(r)+' 0 0 1 '+end.map(pn).join(' ');}
 return 'M '+a.map(pn).join(' ')+' A '+pn(r)+' '+pn(r)+' 0 0 1 '+end.map(pn).join(' ');
}
function pStitchArcs(arcs,detail=false){
 // At a zero-gutter seam merge only exact two-way, tangent-aligned ports.
 // Nonmatching endpoints remain distinct; no artificial bridge or overlap.
 const nodes=new Map(),seen=new Set(),edges=[];
 for(const e of arcs){
  const a=pk(...e.a),b=pk(...e.b),signature=a+'|'+b+'|'+pn(e.r)+'|'+e.span;
  if(seen.has(signature))continue;seen.add(signature);
  const i=edges.length;edges.push({...e,ka:a,kb:b});
  if(!nodes.has(a))nodes.set(a,[]);
  if(!nodes.has(b))nodes.set(b,[]);
  nodes.get(a).push({i,end:'a',t:e.ta});nodes.get(b).push({i,end:'b',t:e.tb});
 }
 const joined=(key,t)=>{const v=nodes.get(key)||[];return v.length===2&&v[0].t===t&&v[1].t===t;};
 const used=new Set(),out=[];
 function walk(i,forward){
  const start=forward?edges[i].ka:edges[i].kb;
  const first=forward?edges[i].a:edges[i].b;
  let d='M '+first.map(pn).join(' '),closed=false;const chain=[];
  while(!used.has(i)){
   const e=edges[i],end=forward?e.b:e.a,key=forward?e.kb:e.ka,t=forward?e.tb:e.ta;
   used.add(i);chain.push({edge:e,forward});
   d+=' A '+pn(e.r)+' '+pn(e.r)+' 0 0 '+(forward?1:0)+' '+end.map(pn).join(' ');
   if(!joined(key,t))break;
   const next=nodes.get(key).find(v=>!used.has(v.i));
   if(!next){closed=key===start;break;}
   i=next.i;forward=next.end==='a';
  }
  d+=(closed?' Z':'');out.push(detail?{d,chain,closed}:d);
 }
 for(let i=0;i<edges.length;i++){
  const e=edges[i];if(!joined(e.ka,e.ta)&&!used.has(i))walk(i,true);else if(!joined(e.kb,e.tb)&&!used.has(i))walk(i,false);
 }
 for(let i=0;i<edges.length;i++)if(!used.has(i))walk(i,true);
 return out;
}
function pSignalGeometry(p,w,h,collectParts=false){
 const [first,last]=pSourceGroups[p.module],group=source.slice(first,last);
 const left=first===0?source[0].x-(source[1].x-source[0].x)/2:(source[first-1].x+source[first].x)/2;
 const right=last===source.length?source[last-1].x+(source[last-1].x-source[last-2].x)/2:(source[last-1].x+source[last].x)/2;
 const width=right-left,top=Math.min(...source.map(l=>l.lo)),bottom=Math.max(...source.map(l=>l.hi)),height=bottom-top;
 const naturalH=height/width;
 let minPitch=Math.min(...group.slice(1).map((l,i)=>(l.x-group[i].x)/width));
 minPitch=Math.min(minPitch,2*(group[0].x-left)/width,2*(right-group.at(-1).x)/width);
 const gap=1/(p.scale/100*(1-p.gutter/100))-1,px=1+gap,py=naturalH*(1+gap);
 const horizontal=p.axis==='horizontal',cols=p.columns,rows=p.rows;
 const fullX=cols*px,fullY=rows*py,spanX=horizontal?fullY:fullX,spanY=horizontal?fullX:fullY;
 const unit=p.fit==='bleed'?Math.max(w/spanX,h/spanY):Math.min(w/spanX,h/spanY);
 // Preserve minimum source pitch even when line weight is animated.
 const stroke=Math.min(p.stroke/100,minPitch*.55),lines=pLineCollector(),rand=random(p.seed);
 const phase=p.phase*Math.PI/180,parts=[];
 const count=Math.min(group.length,p.ribs);
 const selected=count===group.length?group: Array.from({length:count},(_,i)=>group[Math.round(i*(group.length-1)/(count-1))]);
 for(let row=0;row<rows;row++){
  const offset=p.rule==='offset'&&row%2===1?px/2:0;
  // Extra edge tile only for offset rows; the viewBox clips the field.
  for(let col=offset?-1:0;col<cols;col++){
   const x=gap/2+col*px+offset,y=naturalH*gap/2+row*py;
   let flipX=false,flipY=false;
   if(p.rule==='mirror'){flipX=col>=cols/2;flipY=row>=rows/2;}
   else if(p.rule==='alternate'){flipX=col%2!==0;flipY=row%2!==0;}
   else if(p.rule==='wave'){flipX=Math.sin(TAU*p.frequency*((col+.5)/cols*.7+(row+.5)/rows*.3)+phase)<0;}
   else if(p.rule==='sequence'){flipX=Math.floor((col+row)*p.frequency/2+phase/Math.PI)%2!==0;}
   else if(p.rule==='random'){flipX=rand()<.5;flipY=rand()<.5;}
   const partLines=[];
   for(const l of selected){
    let u=(l.x-left)/width,a=(l.lo-top)/width,b=(l.hi-top)/width;
    if(flipX)u=1-u;
    if(flipY)[a,b]=[naturalH-b,naturalH-a];
    const seg=horizontal?[y+a,x+u,y+b,x+u]:[x+u,y+a,x+u,y+b];
    if(collectParts)partLines.push(seg);
    if(x+u<0||x+u>fullX)continue;
    lines.add(...seg);
   }
   if(collectParts)parts.push({row,col,x:horizontal?y:x,y:horizontal?x:y,cw:horizontal?naturalH:1,ch:horizontal?1:naturalH,lines:partLines,paths:[],fills:[]});
  }
 }
 return {parts,signal:true,radial:false,joined:gap<PEPS,phase,stroke,gap,spanX,spanY,minPitch,unit,dx:(w-unit*spanX)/2,dy:(h-unit*spanY)/2,alpha:1,tiles:[],lines:lines.merged(),arcs:[],paths:[],chains:[],fills:[],fillCenters:[]};
}
function pCollectSectorGeometry(p,g,tile,lines,arcs,fills,fillCenters){
 for(const s of tile.sectors){
  if(p.treatment==='scan'){pChords(s,g,p,tile.horizontal,lines);continue;}
  if(p.treatment==='fill'){
   fills.push(pArcCommands(s)+(s.span===4?' Z':' L '+pn(s.cx)+' '+pn(s.cy)+' Z'));const bb=pBounds(s);fillCenters.push([(bb[0]+bb[2])/2,(bb[1]+bb[3])/2]);continue;
  }
  if(p.treatment==='echo'){
   for(let i=0;i<p.echoes;i++){
    // Opposite-corner bundles use the same symmetric ports on every edge.
    // .32 + .68 = 1; 2*.68 < sqrt(2), leaving clearance even at max stroke.
    const r=s.pair?s.size*(.32+.36*i/(p.echoes-1)):s.r*(i+1)/p.echoes;
    pArcEdges(s,r,arcs);
   }
  }else{
   pArcEdges(s,s.r,arcs);
   if(p.treatment==='outline'&&s.span!==4){
    const a=pAt(s,s.start),b=pAt(s,s.start+s.span);
    if(s.span===2)lines.add(...a,...b);
    else {lines.add(s.cx,s.cy,...a);lines.add(s.cx,s.cy,...b);}
   }
  }
 }
}
function pGeometry(p,w,h,clock=null,collectParts=false){
 if(pIsSignal(p))return pSignalGeometry(p,w,h,collectParts);
 const g=pLayout(p,w,h,clock),lines=pLineCollector(),arcs=[],fills=[],fillCenters=[],parts=[];
 for(const tile of g.tiles){
  pCollectSectorGeometry(p,g,tile,lines,arcs,fills,fillCenters);
  if(collectParts){
   const local=pLineCollector(),a=[],f=[],c=[];
   pCollectSectorGeometry(p,g,tile,local,a,f,c);
   parts.push({...tile,lines:local.merged(),paths:pStitchArcs(a),fills:f});
  }
 }
 const chains=pStitchArcs(arcs,true);return {...g,parts,lines:lines.merged(),arcs,paths:chains.map(c=>c.d),chains,fills,fillCenters};
}
/* Motion changes the width of the mathematically aligned centerlines, not
   their coordinates. Every connected arc shares the same global pressure
   field at its seam. Wave components are deliberately out of phase. */
const pMotionPeriods={radialScale:3.2,rotation:3.8,lineShift:4.2,phase:5,reveal:6,breath:12,interference:10,echo:8};
const pMotionNames={radialScale:'Scale ripple',rotation:'Local rotation',lineShift:'Line displacement',phase:'Phase',reveal:'Reveal / taper',breath:'Breath',interference:'Interference',echo:'Delayed echo'};
function pMotionPeriod(p){return pMotionPeriods[p.motion]||5;}
const pWaveMotions=['reveal','breath','interference','echo'];
function pMotionField(p,g,clock){
 const phaseWeight=p.motion==='phase'&&(g.signal||(g.joined&&!['wave','sequence'].includes(p.rule)));
 const D=clock===null||(!pWaveMotions.includes(p.motion)&&!phaseWeight)?0:1-Math.pow(1-clamp(p.depth/75,0,1),1.7);
 const t=TAU*(clock===null?0:clock)/pMotionPeriod(p),phi=p.phase*Math.PI/180;
 const f=p.frequency/2,ox=(p.seed%997)/997*TAU;
 const spanX=g.spanX,spanY=g.spanY;
 // All x/y phases are evaluated in one continuous space, with no per-tile jitter.
 const sample=(x,y)=>{
  const u=x/spanX,v=y/spanY;
  if(phaseWeight)return .5+.5*Math.sin(TAU*f*(u*1.25+v*.67)-t+phi);
  if(p.motion==='reveal')return .5+.5*Math.sin(TAU*f*(u*.80+v*.64)-t+phi);
  if(p.motion==='breath'){
   const a=Math.sin(TAU*f*(u*1.46+v*.67)-2*t+phi+ox);
   const b=Math.sin(TAU*f*(-u*.83+v*2.04)-3*t+phi*.43+1.2+ox*.66);
   const c=Math.sin(TAU*f*(u*2.14-v*.91)+5*t+2.1+ox*.31);
   return clamp(.5+.5*(.47*a+.33*b+.20*c),0,1);
  }
  if(p.motion==='interference'){
   // Two traveling waves collide; cancellations and beat envelopes drift.
   const a=Math.sin(TAU*f*(u*2.7+v*.81)-2*t+phi);
   const b=Math.sin(TAU*f*(-u*1.49+v*2.21)-3*t+ox);
   return Math.pow(Math.abs(.53*a+.47*b),.72);
  }
  if(p.motion==='echo'){
   // One traveling wavefront plus quieter, spatially offset repetitions.
   const q=f*(u*1.05+v*.73)+(Math.sin(TAU*v)*.10)+phi/TAU-t/TAU;
   const pulse=(offset,width)=>{const d=((q-offset+.5)%1+1)%1-.5;return Math.exp(-((d/width)**2));};
   return clamp(.08+.92*pulse(0,.085)+.55*pulse(-.22,.10)+.29*pulse(-.43,.12),0,1);
  }
  return .5;
 };
 let cap=g.stroke*3.6;
 if(g.signal)cap=Math.min(cap,g.minPitch*.78);
 else if(p.treatment==='scan')cap=Math.min(cap,.78/p.ribs);
 if(p.treatment==='echo'){
  const pair=p.module==='pair'&&p.rule!=='radial';
  cap=Math.min(cap,pair?.72*.36/(p.echoes-1):.72*.5/p.echoes);
  if(pair)cap=Math.min(cap,.041);
 }
 if(p.treatment==='arc'||p.treatment==='outline')cap=Math.min(cap,.055);
 if(g.gap>PEPS&&p.treatment!=='scan')cap=Math.min(cap,g.gap*.92);
 cap=Math.max(g.stroke,cap);
 const low=g.stroke*.08;
 const width=q=>lerp(g.stroke,lerp(low,cap,clamp(q,0,1)),D);
 const at=(x,y)=>width(sample(x,y));
 // Reveal is a real asymmetric taper along each individual straight line.
 // The direction changes continuously and at different times in each row.
 const line=(seg,u)=>{
  if(p.motion!=='reveal'||(g.joined&&p.treatment==='outline'))return at(lerp(seg[0],seg[2],u),lerp(seg[1],seg[3],u));
  const x=(seg[0]+seg[2])/2,y=(seg[1]+seg[3])/2;
  const q=sample(x,y),turn=.5+.5*Math.sin(t+TAU*f*(x/spanX*.53-y/spanY*.67)+phi);
  const thin=.02+.10*q,thick=.64+.36*q;
  return width(lerp(lerp(thin,thick,turn),lerp(thick,thin,turn),u));
 };
 return {D,at,line,alpha:(x,y)=>lerp(1,.10+.90*sample(x,y),D)};
}
function pMixedField(p,g,clock,blend){
 const now=pMotionField(p,g,clock);
 if(!blend)return now;
 const old=pMotionField(blend.p,g,blend.time),m=blend.mix;
 return {D:Math.max(now.D,old.D),at:(x,y)=>lerp(old.at(x,y),now.at(x,y),m),line:(s,u)=>lerp(old.line(s,u),now.line(s,u),m),alpha:(x,y)=>lerp(old.alpha(x,y),now.alpha(x,y),m)};
}
// The centerline is unaffected: all variable strokes are symmetric offsets
// about the original line, with flat caps at the original mathematical ends.
const pPoint=(x,y)=>Math.round(x*1e6)/1e6+' '+Math.round(y*1e6)/1e6;
function pRibbon(points,closed=false){
 if(points.length<2)return '';
 const side=(p,sign)=>pPoint(p.x+sign*p.nx*p.w/2,p.y+sign*p.ny*p.w/2);
 const left=points.map(p=>side(p,1)),right=points.slice().reverse().map(p=>side(p,-1));
 return 'M '+left.join(' L ')+(closed?' Z M ':' L ')+right.join(' L ')+' Z';
}
function pLineRibbon(seg,field,p){
 const [x,y,X,Y]=seg,dx=X-x,dy=Y-y,len=Math.hypot(dx,dy);
 if(len<PEPS)return '';
 // Two samples produce a genuine linear taper, not a series of parallel strokes.
 const n=p.motion==='reveal'?1:Math.max(2,Math.min(12,Math.ceil(len*p.frequency*3)));
 const points=[];
 for(let i=0;i<=n;i++){const u=i/n;points.push({x:lerp(x,X,u),y:lerp(y,Y,u),nx:dy/len,ny:-dx/len,w:field.line(seg,u)});}
 return pRibbon(points);
}
function pArcRibbons(ch,field,g){
 const result=[];let pts=[],closed=ch.closed;
 const flush=()=>{if(pts.length>1)result.push(pRibbon(pts,false));pts=[];closed=false;};
 for(const {edge:e,forward} of ch.chain){
  const n=Math.max(8,Math.min(40,Math.ceil(Math.sqrt(e.r*g.unit*1.6))))*e.span;
  const sign=forward?1:-1;
  for(let i=0;i<=n;i++){
   const u=forward?i/n:1-i/n,ang=e.angle+u*e.span*Math.PI/2;
   // Endpoints are exact (including shared seam coordinates).
   const xy=u===0?e.a:u===1?e.b:[e.cx+Math.cos(ang)*e.r,e.cy+Math.sin(ang)*e.r];
   const [x,y]=xy,nx=sign*(x-e.cx)/e.r,ny=sign*(y-e.cy)/e.r;
   const point={x,y,nx,ny,w:field.at(x,y)};
   if(i===0&&pts.length){
    const prev=pts[pts.length-1];
    if(Math.abs(prev.nx*nx+prev.ny*ny-1)<1e-6)continue;
    // A true reversal is a cusp, not a seamless tangent continuation.
    flush();
   }
   pts.push(point);
  }
 }
 if(pts.length>1){
  if(closed){const a=pts[0],b=pts[pts.length-1];if(Math.hypot(a.x-b.x,a.y-b.y)<PEPS&&a.nx*b.nx+a.ny*b.ny>.999999)pts.pop();else closed=false;}
  result.push(pRibbon(pts,closed));
 }
 return result;
}

let pGeometryMemo=null;
function pStableGeometry(p,w,h,clock){
 if(p.motion==='phase'&&clock!==null&&!pIsSignal(p)&&!(p.gutter===0&&p.scale===100&&!['wave','sequence'].includes(p.rule)))return pGeometry(p,w,h,clock);
 const key=[w,h,p.module,p.treatment,p.axis,p.rule,p.fit,p.columns,p.rows,p.gutter,p.scale,p.stroke,p.ribs,p.echoes,p.phase,p.depth,p.frequency,p.seed].join('|');
 if(pGeometryMemo?.key===key)return pGeometryMemo.g;
 const g=pGeometry(p,w,h,null);pGeometryMemo={key,g};return g;
}
const pKineticMotions=['radialScale','rotation','lineShift'];
let pPartsMemo=null;
function pPartsGeometry(p,w,h){
 const key=[w,h,p.module,p.treatment,p.axis,p.rule,p.fit,p.columns,p.rows,p.gutter,p.scale,p.stroke,p.ribs,p.echoes,p.phase,p.depth,p.frequency,p.seed].join('|');
 if(pPartsMemo?.key===key)return pPartsMemo.g;
 const g=pGeometry(p,w,h,null,true);
 pPartsMemo={key,g};return g;
}
function pFrac(x){return ((x%1)+1)%1;}
function pEase(x){x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);}
function pWindow(x,rise,fall){return pEase(x/rise)*pEase((1-x)/fall);}
function pKineticFrame(p,g,clock){
 const amount=Math.sqrt(clamp(p.depth/75,0,1));
 const t=pFrac(clock/pMotionPeriod(p)),f=p.frequency/2;
 const distMax=Math.hypot(g.spanX/2,g.spanY/2);
 // Each module has a fixed grid cell and pivot; all offsets are deterministic.
 const transforms=[],strokes=[],segments=[];
 for(const tile of g.parts){
  const {x,y,cw,ch,row,col}=tile,cx=x+cw/2,cy=y+ch/2;
  const distance=clamp(Math.hypot(cx-g.spanX/2,cy-g.spanY/2)/distMax,0,1);
  let scale=1,angle=0,dx=0,dy=0;
  if(p.motion==='radialScale'){
   const delay=.29*distance;
   const q=clamp((t-delay)/.63,0,1);
   // Scale down and back up with a substantial pause at minimum size.
   const pulse=pWindow(q,.25,.34);
   scale=1-.90*amount*pulse;
  }else if(p.motion==='rotation'&&amount>0){
   // A brief turn, staggered between cells, followed by a longer hold.
   // Adjacent quadrants turn in alternating directions.
   const delay=.085+(.10+.045*f)*distance+.045*((row+col)%2!==0?1:0);
   const duration=.25+.10*(1-amount);
   const q=pEase((t-delay)/duration);
   const sign=(row+col)%2===0?1:-1;
   // The landing's dense vertical pattern uses a restrained, mirrored tilt
   // instead of a full turn that would collapse a tall tile at 90 degrees.
   // Other Line Lab presets retain their original full rotation.
   angle=Number.isFinite(p.rotationSweep)?sign*p.rotationSweep*Math.sin(Math.PI*q):sign*360*q;
   if(q<=1e-8||q>=1-1e-8)angle=0;
   const th=angle*Math.PI/180,c=Math.abs(Math.cos(th)),sn=Math.abs(Math.sin(th));
   // An exact fit in the cell prevents adjacent rotated modules colliding.
   scale=Math.min(1,cw/(cw*c+ch*sn),ch/(cw*sn+ch*c));
  }else if(p.motion==='lineShift'&&p.treatment!=='scan'){
   // A non-line construction shifts as a complete unit, without weight variation.
   const gate=pWindow(t,.16,.22),z=TAU*(2*t+row*.277+col*.183)+p.phase*Math.PI/180;
   scale=1-.38*amount*gate;
   dx=(cw*(1-scale)/2)*Math.sin(z);dy=(ch*(1-scale)/2)*Math.cos(z*1+1.1);
  }
  transforms.push('translate('+pn(cx+dx)+' '+pn(cy+dy)+') rotate('+pn(angle)+') scale('+pn(scale)+') translate('+pn(-cx)+' '+pn(-cy)+')');
  // For scaling/rotation the stroke scales with its entire module. For
  // displacement it is fixed, never a gradient or a variable-width ribbon.
  // Keep the requested pattern strokes legible during the motion, while
  // respecting the original module's minimum pitch and leaving other studies unchanged.
  const stroke=p.holdStroke&&g.signal?Math.min(g.stroke/Math.max(scale,.01),g.minPitch*.55):p.motion==='lineShift'?g.stroke/scale:g.stroke;
  strokes.push(pn(stroke));
  if(p.motion==='lineShift'){
   for(let i=0;i<tile.lines.length;i++){
    const seg=tile.lines[i],vertical=Math.abs(seg[0]-seg[2])<PEPS;
    if(p.treatment!=='scan'){segments.push(seg);continue;}
    const lo=vertical?seg[1]:seg[0],hi=vertical?seg[3]:seg[2],original=(lo+hi)/2,len=hi-lo;
    const boundLo=vertical?y:x,boundHi=boundLo+(vertical?ch:cw),extent=boundHi-boundLo;
    const cross=vertical?seg[0]:seg[1];
    const q=TAU*(2*t+row*.187+col*.113+i*.137)+p.phase*Math.PI/180;
    const q2=TAU*(3*t-row*.123+col*.293-i*.071);
    const q3=TAU*(5*t+cross*.61);
    // Independent, quick attacks with non-synchronous release; periodic
    // harmonics make the full MP4 loop return to its starting frame.
    const gate=pWindow(t,.13,.19);
    const velocity=Math.tanh(2.8*(.64*Math.sin(q)+.23*Math.sin(q2)+.13*Math.sin(q3)));
    const a=amount*gate;
    const usable=Math.max(0,extent-len);
    const shorten=(.29+.18*Math.abs(velocity))*a;
    const newLen=len*(1-shorten);
    const slack=Math.max(0,extent-newLen);
    const safe=clamp(original+velocity*extent*.37*a,boundLo+newLen/2,boundHi-newLen/2);
    const mid=safe;
    segments.push(vertical?[seg[0],mid-newLen/2,seg[2],mid+newLen/2]:[mid-newLen/2,seg[1],mid+newLen/2,seg[3]]);
   }
  }
 }
 return {transforms,strokes,segments};
}
function pLineMarkup(seg){return '<line x1="'+pn(seg[0])+'" y1="'+pn(seg[1])+'" x2="'+pn(seg[2])+'" y2="'+pn(seg[3])+'"/>';}
function pKineticArtwork(p,w,h,transparent,clock,preview){
 const g=pPartsGeometry(p,w,h),frame=pKineticFrame(p,g,clock),kind=p.motion;
 const n=g.parts.reduce((a,t)=>a+t.lines.length+t.paths.length+t.fills.length,0);
 if(preview&&pPreview?.g===g&&pPreview.kinetic===kind&&pPreview.partNodes.length===g.parts.length)
  return {w,h,g,frame,kinetic:kind,body:null,n};
 let body=transparent?'':'<rect width="'+w+'" height="'+h+'" fill="'+p.bg+'"/>';
 body+='<defs><clipPath id="patternClip"><rect width="'+w+'" height="'+h+'"/></clipPath><clipPath id="patternKineticClip"><rect width="'+pn(g.spanX)+'" height="'+pn(g.spanY)+'"/></clipPath></defs><g clip-path="url(#patternClip)"><g transform="translate('+pn(g.dx)+' '+pn(g.dy)+') scale('+pn(g.unit)+')"><g clip-path="url(#patternKineticClip)" data-pattern-kinetic="" color="'+p.fg+'" stroke="currentColor" fill="none" stroke-linecap="butt" stroke-linejoin="round">';
 let j=0;
 for(let i=0;i<g.parts.length;i++){
  const t=g.parts[i];
  body+='<g data-pattern-part="" transform="'+frame.transforms[i]+'" stroke-width="'+frame.strokes[i]+'">';
  if(t.fills.length)body+='<g stroke="none" fill="currentColor">'+t.fills.map(d=>'<path d="'+d+'"/>').join('')+'</g>';
  body+=t.lines.map(seg=>pLineMarkup(kind==='lineShift'?frame.segments[j++]:seg)).join('')+t.paths.map(d=>'<path d="'+d+'"/>').join('')+'</g>';
 }
 return {w,h,g,frame,kinetic:kind,body:body+'</g></g></g>',n};
}
function pArtwork(p,w,h,transparent=false,clock=null,blend=null,preview=false){
 if(clock!==null&&p.depth>0&&pKineticMotions.includes(p.motion))return pKineticArtwork(p,w,h,transparent,clock,preview);
 const g=pStableGeometry(p,w,h,clock);
 const style='fill="none" stroke="'+p.fg+'" stroke-width="'+pn(g.stroke)+'" stroke-linecap="'+(g.joined&&p.treatment==='outline'?'round':'butt')+'" stroke-linejoin="round"';
 let content=transparent?'':'<rect width="'+w+'" height="'+h+'" fill="'+p.bg+'"/>';
 content+='<defs><clipPath id="patternClip"><rect width="'+w+'" height="'+h+'"/></clipPath></defs><g clip-path="url(#patternClip)"><g transform="translate('+pn(g.dx)+' '+pn(g.dy)+') scale('+pn(g.unit)+')"'+(g.alpha<.999?' opacity="'+pn(g.alpha)+'"':'')+'>';
 const field=pMixedField(p,g,clock,blend);
 const fillAlphas=field.D>0?g.fillCenters.map(c=>pn(field.alpha(...c))):null;
 const ribbons=field.D>0?g.lines.map(seg=>pLineRibbon(seg,field,p)).concat(g.chains.flatMap(ch=>pArcRibbons(ch,field,g))).filter(Boolean):null;
 // For stable geometry reuse the SVG DOM nodes, avoiding a full node-tree
 // allocation (and accessibility-tree refresh) sixty times every second.
 if(preview&&pPreview?.g===g&&pPreview.dynamic===(field.D>0)&&pPreview.ribbonNodes.length===(ribbons?.length||0)&&pPreview.fillNodes.length===g.fills.length)
  return {w,h,g,ribbons,fillAlphas,dynamic:field.D>0,body:null,n:g.lines.length+g.paths.length+g.fills.length};
 if(g.fills.length)content+='<g data-pattern-fill="" fill="'+p.fg+'">'+g.fills.map((d,i)=>'<path d="'+d+'"'+(fillAlphas?' opacity="'+fillAlphas[i]+'"':'')+'/>').join('')+'</g>';
 if(g.lines.length||g.paths.length){
  if(field.D>0){content+='<g data-pattern-ribbon="" fill="'+p.fg+'" fill-rule="evenodd">'+ribbons.map(d=>'<path d="'+d+'"/>').join('')+'</g>';}
  else content+='<g data-pattern-stroke="" '+style+'>'+g.lines.map(([x1,y1,x2,y2])=>'<line x1="'+pn(x1)+'" y1="'+pn(y1)+'" x2="'+pn(x2)+'" y2="'+pn(y2)+'"/>').join('')+g.paths.map(d=>'<path d="'+d+'"/>').join('')+'</g>';
 }
 return {w,h,g,ribbons,fillAlphas,dynamic:field.D>0,body:content+'</g></g>',n:g.lines.length+g.paths.length+g.fills.length};
}
window.SoundcheckLineLab=Object.freeze({defaults,geometry,motionState,pDefaults,presets:PP,pArtwork,pPartsGeometry,pKineticFrame});
})();
