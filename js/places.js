'use strict';
/* Places: every district of Punjab (41) plus Islamabad, with the district headquarters' approximate location.
   Used for weather and mandi distance when GPS is off, and for the farmer's profile. Each district headquarters also has a mandi. */
const DIST=[
['Attock','اٹک',33.7660,72.3609],['Bahawalnagar','بہاولنگر',29.9987,73.2536],['Bahawalpur','بہاولپور',29.3956,71.6836],
['Bhakkar','بھکر',31.6333,71.0667],['Chakwal','چکوال',32.9328,72.8630],['Chiniot','چنیوٹ',31.7200,72.9789],
['Dera Ghazi Khan','ڈیرہ غازی خان',30.0459,70.6403],['Faisalabad','فیصل آباد',31.4504,73.1350],['Gujranwala','گوجرانوالہ',32.1877,74.1945],
['Gujrat','گجرات',32.5739,74.0789],['Hafizabad','حافظ آباد',32.0712,73.6880],['Islamabad','اسلام آباد',33.6844,73.0479],
['Jhang','جھنگ',31.2681,72.3181],['Jhelum','جہلم',32.9405,73.7276],['Kasur','قصور',31.1187,74.4630],
['Khanewal','خانیوال',30.3017,71.9321],['Khushab','خوشاب',32.2955,72.3489],['Kot Addu','کوٹ ادو',30.4695,70.9668],
['Lahore','لاہور',31.5204,74.3587],['Layyah','لیہ',30.9693,70.9428],['Lodhran','لودھراں',29.5339,71.6324],
['Mandi Bahauddin','منڈی بہاؤالدین',32.5861,73.4917],['Mianwali','میانوالی',32.5853,71.5436],['Multan','ملتان',30.1575,71.5249],
['Murree','مری',33.9070,73.3943],['Muzaffargarh','مظفرگڑھ',30.0736,71.1805],['Nankana Sahib','ننکانہ صاحب',31.4501,73.7065],
['Narowal','نارووال',32.1020,74.8730],['Okara','اوکاڑہ',30.8081,73.4458],['Pakpattan','پاکپتن',30.3436,73.3870],
['Rahim Yar Khan','رحیم یار خان',28.4202,70.2952],['Rajanpur','راجن پور',29.1044,70.3301],['Rawalpindi','راولپنڈی',33.5651,73.0169],
['Sahiwal','ساہیوال',30.6682,73.1114],['Sargodha','سرگودھا',32.0836,72.6711],['Sheikhupura','شیخوپورہ',31.7131,73.9783],
['Sialkot','سیالکوٹ',32.4945,74.5229],['Talagang','تلہ گنگ',32.9277,72.4157],['Taunsa','تونسہ',30.7044,70.6505],
['Toba Tek Singh','ٹوبہ ٹیک سنگھ',30.9709,72.4826],['Vehari','وہاڑی',30.0452,72.3489],['Wazirabad','وزیر آباد',32.4428,74.1195]
].map(([n,u,lat,lon])=>({n,u,lat,lon}));
const DIST0=DIST.findIndex(d=>d.n=='Rawalpindi');
