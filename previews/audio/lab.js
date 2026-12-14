(() => {
  // src/terms.js
  var TERMS = [
    {
      id: "lichun",
      name: "\u7ACB\u6625",
      pinyin: "L\xEC Ch\u016Bn",
      en: "Beginning of Spring",
      season: "spring",
      start: [2, 4],
      end: [2, 18],
      dateLabel: "02.04 \u2014 02.18",
      poem: {
        lines: ["\u5F8B\u56DE\u5C81\u665A\u51B0\u971C\u5C11", "\u6625\u5230\u4EBA\u95F4\u8349\u6728\u77E5"],
        author: "\u5F20\u683B",
        dynasty: "\u5B8B",
        title: "\u7ACB\u6625\u5076\u6210"
      },
      pentads: ["\u4E1C\u98CE\u89E3\u51BB", "\u86F0\u866B\u59CB\u632F", "\u9C7C\u965F\u8D1F\u51B0"],
      note: "\u51B0\u8FD8\u5728\uFF0C\u6C34\u5DF2\u7ECF\u9192\u4E86\u3002\u4EAD\u524D\u90A3\u682A\u8001\u6885\uFF0C\u5148\u4E8E\u5C71\u8272\u5F00\u4E86\u4E00\u6735\u3002"
    },
    {
      id: "yushui",
      name: "\u96E8\u6C34",
      pinyin: "Y\u01D4 Shu\u01D0",
      en: "Rain Water",
      season: "spring",
      start: [2, 18],
      end: [3, 5],
      dateLabel: "02.18 \u2014 03.05",
      poem: {
        lines: ["\u5929\u8857\u5C0F\u96E8\u6DA6\u5982\u9165", "\u8349\u8272\u9065\u770B\u8FD1\u5374\u65E0"],
        author: "\u97E9\u6108",
        dynasty: "\u5510",
        title: "\u65E9\u6625\u5448\u6C34\u90E8\u5F20\u5341\u516B\u5458\u5916"
      },
      pentads: ["\u736D\u796D\u9C7C", "\u5019\u96C1\u5317", "\u8349\u6728\u840C\u52A8"],
      note: "\u96E8\u7EC6\u5F97\u4E0D\u6210\u7EBF\uFF0C\u5C71\u88AB\u6D17\u5F97\u66F4\u8FDC\u3002\u67F3\u6761\u5148\u7EFF\u4E86\uFF0C\u5F88\u6D45\uFF0C\u50CF\u521A\u8C03\u597D\u7684\u989C\u8272\u8FD8\u6CA1\u6562\u5F80\u5C71\u4E0A\u6D82\u3002"
    },
    {
      id: "jingzhe",
      name: "\u60CA\u86F0",
      pinyin: "J\u012Bng Zh\xE9",
      en: "Awakening of Insects",
      season: "spring",
      start: [3, 5],
      end: [3, 20],
      dateLabel: "03.05 \u2014 03.20",
      poem: {
        lines: ["\u5FAE\u96E8\u4F17\u5349\u65B0", "\u4E00\u96F7\u60CA\u86F0\u59CB"],
        author: "\u97E6\u5E94\u7269",
        dynasty: "\u5510",
        title: "\u89C2\u7530\u5BB6"
      },
      pentads: ["\u6843\u59CB\u534E", "\u4ED3\u5E9A\u9E23", "\u9E70\u5316\u4E3A\u9E20"],
      note: "\u591C\u91CC\u7B2C\u4E00\u58F0\u96F7\uFF0C\u4ECE\u5C71\u90A3\u8FB9\u6EDA\u8FC7\u6765\u3002\u6843\u679D\u542C\u89C1\u4E86\uFF0C\u4FBF\u4EAE\u4E86\u3002"
    },
    {
      id: "chunfen",
      name: "\u6625\u5206",
      pinyin: "Ch\u016Bn F\u0113n",
      en: "Spring Equinox",
      season: "spring",
      start: [3, 20],
      end: [4, 5],
      dateLabel: "03.20 \u2014 04.05",
      poem: {
        lines: ["\u4EF2\u6625\u521D\u56DB\u65E5", "\u6625\u8272\u6B63\u4E2D\u5206"],
        author: "\u5F90\u94C9",
        dynasty: "\u5B8B",
        title: "\u6625\u5206\u65E5"
      },
      pentads: ["\u7384\u9E1F\u81F3", "\u96F7\u4E43\u53D1\u58F0", "\u59CB\u7535"],
      note: "\u663C\u591C\u5404\u6267\u4E00\u534A\u3002\u71D5\u5B50\u526A\u5F00\u8584\u96FE\uFF0C\u628A\u6625\u5929\u5206\u6210\u4E24\u884C\u3002"
    },
    {
      id: "qingming",
      name: "\u6E05\u660E",
      pinyin: "Q\u012Bng M\xEDng",
      en: "Pure Brightness",
      season: "spring",
      start: [4, 5],
      end: [4, 20],
      dateLabel: "04.05 \u2014 04.20",
      poem: {
        lines: ["\u68A8\u82B1\u98CE\u8D77\u6B63\u6E05\u660E", "\u6E38\u5B50\u5BFB\u6625\u534A\u51FA\u57CE"],
        author: "\u5434\u60DF\u4FE1",
        dynasty: "\u5B8B",
        title: "\u82CF\u5824\u6E05\u660E\u5373\u4E8B"
      },
      pentads: ["\u6850\u59CB\u534E", "\u7530\u9F20\u5316\u4E3A\u9D3D", "\u8679\u59CB\u89C1"],
      note: "\u96E8\u843D\u4E86\u4E00\u591C\uFF0C\u767D\u82B1\u74E3\u8D34\u5728\u77F3\u9636\u4E0A\u3002\u626B\u9636\u7684\u4EBA\u8FD8\u6CA1\u6765\uFF0C\u8C01\u4E5F\u6CA1\u820D\u5F97\u8E29\u3002"
    },
    {
      id: "guyu",
      name: "\u8C37\u96E8",
      pinyin: "G\u01D4 Y\u01D4",
      en: "Grain Rain",
      season: "spring",
      start: [4, 20],
      end: [5, 5],
      dateLabel: "04.20 \u2014 05.05",
      poem: {
        lines: ["\u8C37\u96E8\u6625\u5149\u6653", "\u5C71\u5DDD\u9EDB\u8272\u9752"],
        author: "\u5143\u7A39",
        dynasty: "\u5510",
        title: "\u548F\u5EFF\u56DB\u6C14\u8BD7 \xB7 \u8C37\u96E8\u4E09\u6708\u4E2D"
      },
      pentads: ["\u840D\u59CB\u751F", "\u9E23\u9E20\u62C2\u5176\u7FBD", "\u6234\u80DC\u964D\u4E8E\u6851"],
      note: "\u96E8\u65AD\u65AD\u7EED\u7EED\u4E0B\u4E86\u51E0\u5929\uFF0C\u65B0\u53F6\u628A\u5C71\u76D6\u4E25\u4E86\u3002\u5C0F\u821F\u5212\u8FC7\u6E56\u9762\uFF0C\u7EFF\u75D5\u5206\u5F00\uFF0C\u534A\u5929\u624D\u5408\u4E0A\u3002"
    },
    {
      id: "lixia",
      name: "\u7ACB\u590F",
      pinyin: "L\xEC Xi\xE0",
      en: "Beginning of Summer",
      season: "summer",
      start: [5, 5],
      end: [5, 21],
      dateLabel: "05.05 \u2014 05.21",
      poem: {
        lines: ["\u7EFF\u6811\u9634\u6D53\u590F\u65E5\u957F", "\u697C\u53F0\u5012\u5F71\u5165\u6C60\u5858"],
        author: "\u9AD8\u9A88",
        dynasty: "\u5510",
        title: "\u5C71\u4EAD\u590F\u65E5"
      },
      pentads: ["\u877C\u8748\u9E23", "\u86AF\u8693\u51FA", "\u738B\u74DC\u751F"],
      note: "\u8749\u8FD8\u6CA1\u6765\uFF0C\u6811\u5F71\u5148\u539A\u4E86\u3002\u4EAD\u5B50\u91CC\u7684\u4EBA\uFF0C\u5F00\u59CB\u7B49\u4E00\u9635\u98CE\u3002"
    },
    {
      id: "xiaoman",
      name: "\u5C0F\u6EE1",
      pinyin: "Xi\u01CEo M\u01CEn",
      en: "Grain Buds",
      season: "summer",
      start: [5, 21],
      end: [6, 5],
      dateLabel: "05.21 \u2014 06.05",
      poem: {
        lines: ["\u9EA6\u7A57\u521D\u9F50\u7A1A\u5B50\u5A07", "\u6851\u53F6\u6B63\u80A5\u8695\u98DF\u9971"],
        author: "\u6B27\u9633\u4FEE",
        dynasty: "\u5B8B",
        title: "\u5F52\u7530\u56DB\u65F6\u4E50\u6625\u590F\u4E8C\u9996 \xB7 \u5176\u4E8C"
      },
      pentads: ["\u82E6\u83DC\u79C0", "\u9761\u8349\u6B7B", "\u9EA6\u79CB\u81F3"],
      note: "\u6708\u4EAE\u843D\u5728\u6E56\u5FC3\uFF0C\u4E0D\u5706\uFF0C\u4E5F\u4E0D\u7F3A\u3002\u9EA6\u5B50\u5728\u5C71\u5916\u704C\u6D46\uFF0C\u6709\u98CE\u7ECF\u8FC7\uFF0C\u5C31\u4F4E\u4E0B\u53BB\u4E00\u7247\u3002"
    },
    {
      id: "mangzhong",
      name: "\u8292\u79CD",
      pinyin: "M\xE1ng Zh\xF2ng",
      en: "Grain in Ear",
      season: "summer",
      start: [6, 5],
      end: [6, 21],
      dateLabel: "06.05 \u2014 06.21",
      poem: {
        lines: ["\u65F6\u96E8\u53CA\u8292\u79CD", "\u56DB\u91CE\u7686\u63D2\u79E7"],
        author: "\u9646\u6E38",
        dynasty: "\u5B8B",
        title: "\u65F6\u96E8"
      },
      pentads: ["\u87B3\u8782\u751F", "\u9D59\u59CB\u9E23", "\u53CD\u820C\u65E0\u58F0"],
      note: "\u96E8\u4E0B\u5F97\u6025\uFF0C\u5C71\u5916\u6C34\u7530\u4EAE\u5F97\u6643\u773C\u3002\u4EBA\u5F2F\u7740\u8170\uFF0C\u4E00\u5784\u5784\u5F80\u540E\u9000\uFF1B\u5C71\u8FD9\u8FB9\uFF0C\u9752\u82D4\u722C\u4E0A\u4E86\u77F3\u9636\u3002"
    },
    {
      id: "xiazhi",
      name: "\u590F\u81F3",
      pinyin: "Xi\xE0 Zh\xEC",
      en: "Summer Solstice",
      season: "summer",
      start: [6, 21],
      end: [7, 7],
      dateLabel: "06.21 \u2014 07.07",
      poem: {
        lines: ["\u663C\u6677\u5DF2\u4E91\u6781", "\u5BB5\u6F0F\u81EA\u6B64\u957F"],
        author: "\u97E6\u5E94\u7269",
        dynasty: "\u5510",
        title: "\u590F\u81F3\u907F\u6691\u5317\u6C60"
      },
      pentads: ["\u9E7F\u89D2\u89E3", "\u8729\u59CB\u9E23", "\u534A\u590F\u751F"],
      note: "\u767D\u5929\u957F\u5230\u4E86\u5C3D\u5934\u3002\u65E5\u5F71\u505C\u5728\u9636\u524D\uFF0C\u4E45\u4E45\u4E0D\u80AF\u8D70\u3002"
    },
    {
      id: "xiaoshu",
      name: "\u5C0F\u6691",
      pinyin: "Xi\u01CEo Sh\u01D4",
      en: "Minor Heat",
      season: "summer",
      start: [7, 7],
      end: [7, 23],
      dateLabel: "07.07 \u2014 07.23",
      poem: {
        lines: ["\u500F\u5FFD\u6E29\u98CE\u81F3", "\u56E0\u5FAA\u5C0F\u6691\u6765"],
        author: "\u5143\u7A39",
        dynasty: "\u5510",
        title: "\u548F\u5EFF\u56DB\u6C14\u8BD7 \xB7 \u5C0F\u6691\u516D\u6708\u8282"
      },
      pentads: ["\u6E29\u98CE\u81F3", "\u87CB\u87C0\u5C45\u5B87", "\u9E70\u59CB\u9E37"],
      note: "\u98CE\u4ECE\u6E56\u9762\u5439\u8FC7\u6765\uFF0C\u8FDE\u8377\u82B1\u90FD\u662F\u6E29\u7684\u3002\u5929\u9ED1\u4EE5\u540E\uFF0C\u82A6\u82C7\u91CC\u4EAE\u8D77\u4E00\u76CF\u76CF\u5C0F\u706F\u3002"
    },
    {
      id: "dashu",
      name: "\u5927\u6691",
      pinyin: "D\xE0 Sh\u01D4",
      en: "Major Heat",
      season: "summer",
      start: [7, 23],
      end: [8, 7],
      dateLabel: "07.23 \u2014 08.07",
      poem: {
        lines: ["\u8D64\u65E5\u51E0\u65F6\u8FC7", "\u6E05\u98CE\u65E0\u5904\u5BFB"],
        author: "\u66FE\u51E0",
        dynasty: "\u5B8B",
        title: "\u5927\u6691"
      },
      pentads: ["\u8150\u8349\u4E3A\u8424", "\u571F\u6DA6\u6EBD\u6691", "\u5927\u96E8\u65F6\u884C"],
      note: "\u5927\u96E8\u6765\u65F6\uFF0C\u6574\u5EA7\u5C71\u90FD\u5B89\u9759\u4E0B\u6765\u3002\u53EA\u6709\u96F7\u58F0\uFF0C\u66FF\u5B83\u8BF4\u8BDD\u3002"
    },
    {
      id: "liqiu",
      name: "\u7ACB\u79CB",
      pinyin: "L\xEC Qi\u016B",
      en: "Beginning of Autumn",
      season: "autumn",
      start: [8, 7],
      end: [8, 23],
      dateLabel: "08.07 \u2014 08.23",
      poem: {
        lines: ["\u4E73\u9E26\u557C\u6563\u7389\u5C4F\u7A7A", "\u4E00\u6795\u65B0\u51C9\u4E00\u6247\u98CE"],
        author: "\u5218\u7FF0",
        dynasty: "\u5B8B",
        title: "\u7ACB\u79CB"
      },
      pentads: ["\u51C9\u98CE\u81F3", "\u767D\u9732\u964D", "\u5BD2\u8749\u9E23"],
      note: "\u6691\u6C14\u6CA1\u9000\uFF0C\u98CE\u5148\u7A7A\u4E86\u4E00\u70B9\u3002\u77F3\u9636\u4E0A\u843D\u4E86\u7B2C\u4E00\u7247\u53F6\u5B50\uFF0C\u8C01\u4E5F\u6CA1\u542C\u89C1\u3002"
    },
    {
      id: "chushu",
      name: "\u5904\u6691",
      pinyin: "Ch\u01D4 Sh\u01D4",
      en: "End of Heat",
      season: "autumn",
      start: [8, 23],
      end: [9, 7],
      dateLabel: "08.23 \u2014 09.07",
      poem: {
        lines: ["\u5904\u6691\u65E0\u4E09\u65E5", "\u65B0\u51C9\u76F4\u4E07\u91D1"],
        author: "\u82CF\u6CC2",
        dynasty: "\u5B8B",
        title: "\u957F\u6C5F\u4E8C\u9996 \xB7 \u5176\u4E8C"
      },
      pentads: ["\u9E70\u4E43\u796D\u9E1F", "\u5929\u5730\u59CB\u8083", "\u79BE\u4E43\u767B"],
      note: "\u592A\u9633\u843D\u5C71\u4EE5\u540E\uFF0C\u98CE\u7EC8\u4E8E\u4E0D\u50CF\u767D\u5929\u90A3\u4E48\u70EB\u3002\u5C0F\u821F\u505C\u5728\u6E56\u5FC3\uFF0C\u6CA1\u4EBA\u50AC\u5B83\u9760\u5CB8\u3002"
    },
    {
      id: "bailu",
      name: "\u767D\u9732",
      pinyin: "B\xE1i L\xF9",
      en: "White Dew",
      season: "autumn",
      start: [9, 7],
      end: [9, 23],
      dateLabel: "09.07 \u2014 09.23",
      poem: {
        lines: ["\u9732\u4ECE\u4ECA\u591C\u767D", "\u6708\u662F\u6545\u4E61\u660E"],
        author: "\u675C\u752B",
        dynasty: "\u5510",
        title: "\u6708\u591C\u5FC6\u820D\u5F1F"
      },
      pentads: ["\u9E3F\u96C1\u6765", "\u7384\u9E1F\u5F52", "\u7FA4\u9E1F\u517B\u7F9E"],
      note: "\u9732\u6C34\u5148\u843D\u5728\u8349\u53F6\u4E0A\uFF0C\u540E\u843D\u5728\u978B\u5C16\u4E0A\u3002\u6708\u4EAE\u7167\u7740\u6E56\uFF0C\u50CF\u4E00\u5C01\u6CA1\u6709\u5730\u5740\u7684\u4FE1\u3002"
    },
    {
      id: "qiufen",
      name: "\u79CB\u5206",
      pinyin: "Qi\u016B F\u0113n",
      en: "Autumn Equinox",
      season: "autumn",
      start: [9, 23],
      end: [10, 8],
      dateLabel: "09.23 \u2014 10.08",
      poem: {
        lines: ["\u91D1\u6C14\u79CB\u5206", "\u98CE\u6E05\u9732\u51B7\u79CB\u671F\u534A"],
        author: "\u8C22\u9038",
        dynasty: "\u5B8B",
        title: "\u70B9\u7EDB\u5507 \xB7 \u91D1\u6C14\u79CB\u5206"
      },
      pentads: ["\u96F7\u59CB\u6536\u58F0", "\u86F0\u866B\u576F\u6237", "\u6C34\u59CB\u6DB8"],
      note: "\u79CB\u8272\u5E73\u5206\u3002\u5C71\u4E00\u534A\u7ED9\u67AB\uFF0C\u4E00\u534A\u7ED9\u6708\uFF1B\u6E56\u5728\u4E2D\u95F4\uFF0C\u8C01\u4E5F\u4E0D\u504F\u3002"
    },
    {
      id: "hanlu",
      name: "\u5BD2\u9732",
      pinyin: "H\xE1n L\xF9",
      en: "Cold Dew",
      season: "autumn",
      start: [10, 8],
      end: [10, 23],
      dateLabel: "10.08 \u2014 10.23",
      poem: {
        lines: ["\u8885\u8885\u51C9\u98CE\u52A8", "\u51C4\u51C4\u5BD2\u9732\u96F6"],
        author: "\u767D\u5C45\u6613",
        dynasty: "\u5510",
        title: "\u6C60\u4E0A"
      },
      pentads: ["\u9E3F\u96C1\u6765\u5BBE", "\u96C0\u5165\u5927\u6C34\u4E3A\u86E4", "\u83CA\u6709\u9EC4\u534E"],
      note: "\u7EFF\u610F\u53C8\u9000\u4E86\u4E00\u5C42\uFF0C\u67AB\u53F6\u7EA2\u4E86\u4E00\u5BF8\u3002\u83CA\u82B1\u5728\u4EAD\u5916\uFF0C\u66FF\u79CB\u5929\u5B88\u7740\u9999\u3002"
    },
    {
      id: "shuangjiang",
      name: "\u971C\u964D",
      pinyin: "Shu\u0101ng Ji\xE0ng",
      en: "Frost's Descent",
      season: "autumn",
      start: [10, 23],
      end: [11, 7],
      dateLabel: "10.23 \u2014 11.07",
      poem: {
        lines: ["\u971C\u964D\u6C34\u8FD4\u58D1", "\u98CE\u843D\u6728\u5F52\u5C71"],
        author: "\u767D\u5C45\u6613",
        dynasty: "\u5510",
        title: "\u5C81\u665A"
      },
      pentads: ["\u8C7A\u4E43\u796D\u517D", "\u8349\u6728\u9EC4\u843D", "\u86F0\u866B\u54B8\u4FEF"],
      note: "\u6E05\u65E9\u7684\u971C\u53EA\u8584\u8584\u4E00\u5C42\uFF0C\u50CF\u6708\u5149\u8D70\u65F6\u5FD8\u4E86\u6536\u3002\u8E29\u8FC7\u77F3\u9636\uFF0C\u811A\u5370\u5F88\u5FEB\u5C31\u6CA1\u4E86\u3002"
    },
    {
      id: "lidong",
      name: "\u7ACB\u51AC",
      pinyin: "L\xEC D\u014Dng",
      en: "Beginning of Winter",
      season: "winter",
      start: [11, 7],
      end: [11, 22],
      dateLabel: "11.07 \u2014 11.22",
      poem: {
        lines: ["\u7EC6\u96E8\u751F\u5BD2\u672A\u6709\u971C", "\u5EAD\u524D\u6728\u53F6\u534A\u9752\u9EC4"],
        author: "\u4EC7\u8FDC",
        dynasty: "\u5B8B\u672B\u5143\u521D",
        title: "\u7ACB\u51AC\u5373\u4E8B\u4E8C\u9996 \xB7 \u5176\u4E00"
      },
      pentads: ["\u6C34\u59CB\u51B0", "\u5730\u59CB\u51BB", "\u96C9\u5165\u5927\u6C34\u4E3A\u8703"],
      note: "\u6E56\u9762\u7ED3\u4E86\u7B2C\u4E00\u5C42\u8584\u51B0\uFF0C\u5C0F\u821F\u9760\u5CB8\u6B47\u7740\u3002\u4EAD\u91CC\u751F\u8D77\u706B\uFF0C\u7089\u4E0A\u5750\u7740\u4E00\u58F6\u6C34\uFF0C\u767D\u6C14\u6162\u6162\u5347\u8D77\u6765\u3002"
    },
    {
      id: "xiaoxue",
      name: "\u5C0F\u96EA",
      pinyin: "Xi\u01CEo Xu\u011B",
      en: "Minor Snow",
      season: "winter",
      start: [11, 22],
      end: [12, 7],
      dateLabel: "11.22 \u2014 12.07",
      poem: {
        lines: ["\u82B1\u96EA\u968F\u98CE\u4E0D\u538C\u770B", "\u66F4\u591A\u8FD8\u80AF\u5931\u6797\u5CE6"],
        author: "\u6234\u53D4\u4F26",
        dynasty: "\u5510",
        title: "\u5C0F\u96EA"
      },
      pentads: ["\u8679\u85CF\u4E0D\u89C1", "\u5929\u6C14\u4E0A\u5347\u5730\u6C14\u4E0B\u964D", "\u95ED\u585E\u800C\u6210\u51AC"],
      note: "\u96EA\u8FD8\u6CA1\u94FA\u6EE1\u5C71\uFF0C\u53EA\u591F\u7ED9\u679D\u5934\u63CF\u4E00\u4E2A\u8FB9\u3002\u6E56\u8FD8\u662F\u9752\u7684\uFF0C\u5C0F\u821F\u5148\u767D\u4E86\u3002"
    },
    {
      id: "daxue",
      name: "\u5927\u96EA",
      pinyin: "D\xE0 Xu\u011B",
      en: "Major Snow",
      season: "winter",
      start: [12, 7],
      end: [12, 22],
      dateLabel: "12.07 \u2014 12.22",
      poem: {
        lines: ["\u7EC8\u5357\u9634\u5CAD\u79C0", "\u79EF\u96EA\u6D6E\u4E91\u7AEF"],
        author: "\u7956\u548F",
        dynasty: "\u5510",
        title: "\u7EC8\u5357\u671B\u4F59\u96EA"
      },
      pentads: ["\u9E56\u9D20\u4E0D\u9E23", "\u864E\u59CB\u4EA4", "\u8354\u633A\u51FA"],
      note: "\u5929\u6697\u4E86\uFF0C\u96EA\u8FD8\u6CA1\u4E0B\u6765\u3002\u706F\u5148\u4EAE\u8D77\u6765\uFF0C\u66FF\u5C71\u7B49\u4E00\u4E2A\u4EBA\u3002"
    },
    {
      id: "dongzhi",
      name: "\u51AC\u81F3",
      pinyin: "D\u014Dng Zh\xEC",
      en: "Winter Solstice",
      season: "winter",
      start: [12, 22],
      end: [1, 5],
      dateLabel: "12.22 \u2014 01.05",
      poem: {
        lines: ["\u5929\u65F6\u4EBA\u4E8B\u65E5\u76F8\u50AC", "\u51AC\u81F3\u9633\u751F\u6625\u53C8\u6765"],
        author: "\u675C\u752B",
        dynasty: "\u5510",
        title: "\u5C0F\u81F3"
      },
      pentads: ["\u86AF\u8693\u7ED3", "\u9E8B\u89D2\u89E3", "\u6C34\u6CC9\u52A8"],
      note: "\u4E00\u5E74\u91CC\u591C\u6700\u957F\u7684\u4E00\u5929\u3002\u592A\u9633\u65E9\u65E9\u5C31\u843D\u4E86\uFF0C\u706F\u70B9\u5F97\u6BD4\u5E73\u65F6\u65E9\uFF0C\u7089\u706B\u4E5F\u80AF\u591A\u70E7\u4E00\u4F1A\u513F\u3002"
    },
    {
      id: "xiaohan",
      name: "\u5C0F\u5BD2",
      pinyin: "Xi\u01CEo H\xE1n",
      en: "Minor Cold",
      season: "winter",
      start: [1, 5],
      end: [1, 20],
      dateLabel: "01.05 \u2014 01.20",
      poem: {
        lines: ["\u5C0F\u5BD2\u8FDE\u5927\u5415", "\u6B22\u9E4A\u5792\u65B0\u5DE2"],
        author: "\u5143\u7A39",
        dynasty: "\u5510",
        title: "\u548F\u5EFF\u56DB\u6C14\u8BD7 \xB7 \u5C0F\u5BD2\u5341\u4E8C\u6708\u8282"
      },
      pentads: ["\u96C1\u5317\u4E61", "\u9E4A\u59CB\u5DE2", "\u96C9\u59CB\u96CA"],
      note: "\u8001\u6811\u4E0A\u7684\u559C\u9E4A\u8854\u6765\u4E00\u6839\u67AF\u679D\uFF0C\u6CA1\u653E\u7A33\uFF0C\u53C8\u6389\u4E86\u3002\u96EA\u4ECE\u679D\u5934\u7C0C\u7C0C\u843D\u4E0B\u6765\uFF0C\u5B83\u4E5F\u4E0D\u607C\u3002"
    },
    {
      id: "dahan",
      name: "\u5927\u5BD2",
      pinyin: "D\xE0 H\xE1n",
      en: "Major Cold",
      season: "winter",
      start: [1, 20],
      end: [2, 4],
      dateLabel: "01.20 \u2014 02.04",
      poem: {
        lines: ["\u65E7\u96EA\u672A\u53CA\u6D88", "\u65B0\u96EA\u53C8\u62E5\u6237"],
        author: "\u90B5\u96CD",
        dynasty: "\u5B8B",
        title: "\u5927\u5BD2\u541F"
      },
      pentads: ["\u9E21\u59CB\u4E73", "\u5F81\u9E1F\u5389\u75BE", "\u6C34\u6CFD\u8179\u575A"],
      note: "\u96EA\u843D\u4E86\u4E00\u591C\u3002\u77F3\u9636\u53EA\u626B\u51FA\u4E00\u534A\uFF0C\u53E6\u4E00\u534A\u7684\u8DEF\uFF0C\u7559\u7ED9\u96EA\uFF1B\u8E29\u4E0A\u53BB\uFF0C\u5E95\u4E0B\u90A3\u5C42\u8FD8\u662F\u65E7\u7684\u3002"
    }
  ];
  function getTodayTerm(date = /* @__PURE__ */ new Date()) {
    const md = (date.getMonth() + 1) * 100 + date.getDate();
    const ordered = [...TERMS].sort((a, b) => {
      const ka = a.start[0] * 100 + a.start[1];
      const kb = b.start[0] * 100 + b.start[1];
      return ka - kb;
    });
    let cur = TERMS.find((t) => t.id === "dongzhi");
    for (const t of ordered) {
      const k = t.start[0] * 100 + t.start[1];
      if (k <= md) cur = t;
    }
    return cur;
  }
  var TODAY_TERM = getTodayTerm();

  // src/audio.js
  var TAU = Math.PI * 2;
  var clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  var midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s);
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function() {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var MODES = {
    gong: [0, 2, 4, 7, 9],
    // 宫：1 2 3 5 6
    shang: [0, 2, 5, 7, 10],
    // 商：2 3 5 6 1
    jue: [0, 3, 5, 8, 10],
    // 角：3 5 6 1 2
    zhi: [0, 2, 5, 7, 9],
    // 徵：5 6 1 2 3
    yu: [0, 3, 5, 7, 10]
    // 羽：6 1 2 3 5
  };
  var ALL_IDS = [
    "lichun",
    "yushui",
    "jingzhe",
    "chunfen",
    "qingming",
    "guyu",
    "lixia",
    "xiaoman",
    "mangzhong",
    "xiazhi",
    "xiaoshu",
    "dashu",
    "liqiu",
    "chushu",
    "bailu",
    "qiufen",
    "hanlu",
    "shuangjiang",
    "lidong",
    "xiaoxue",
    "daxue",
    "dongzhi",
    "xiaohan",
    "dahan"
  ];
  var PROFILES = {};
  function defTerm(id, root, mode, o = {}) {
    PROFILES[id] = {
      id,
      root,
      mode,
      brightness: o.bright == null ? 0.55 : o.bright,
      pad: o.pad == null ? 0.95 : o.pad,
      cuckoo: !!o.cuckoo,
      cicada: !!o.cicada,
      events: Object.assign({ pluck: 0.4, chime: 0.12, drum: 0.06, wood: 0.06 }, o.events || {}),
      amb: Object.assign(
        { wind: 0, rain: 0, snow: 0, insects: 0, water: 0, birds: 0, fire: 0, thunder: 0 },
        o.amb || {}
      )
    };
  }
  defTerm("lichun", 50, "gong", { bright: 0.62, pad: 0.92, cuckoo: true, events: { pluck: 0.42, chime: 0.11, drum: 0.055, wood: 0.045 }, amb: { wind: 0.32, water: 0.16, birds: 0.26, snow: 0.06 } });
  defTerm("yushui", 50, "gong", { bright: 0.5, pad: 0.95, cuckoo: true, events: { pluck: 0.36, chime: 0.12, drum: 0.055, wood: 0.04 }, amb: { wind: 0.28, rain: 0.55, water: 0.32, birds: 0.1 } });
  defTerm("jingzhe", 52, "zhi", { bright: 0.58, pad: 0.96, cuckoo: true, events: { pluck: 0.4, chime: 0.12, drum: 0.13, wood: 0.05 }, amb: { wind: 0.24, rain: 0.38, water: 0.18, birds: 0.14, thunder: 0.55 } });
  defTerm("chunfen", 55, "gong", { bright: 0.7, pad: 0.9, cuckoo: true, events: { pluck: 0.48, chime: 0.12, drum: 0.065, wood: 0.06 }, amb: { wind: 0.34, water: 0.38, birds: 0.52, rain: 0.08 } });
  defTerm("qingming", 50, "yu", { bright: 0.46, pad: 0.98, events: { pluck: 0.34, chime: 0.14, drum: 0.05, wood: 0.04 }, amb: { wind: 0.3, rain: 0.6, water: 0.26, birds: 0.08 } });
  defTerm("guyu", 55, "zhi", { bright: 0.64, pad: 0.92, cuckoo: true, events: { pluck: 0.44, chime: 0.11, drum: 0.065, wood: 0.06 }, amb: { wind: 0.26, rain: 0.46, water: 0.46, birds: 0.2, insects: 0.12 } });
  defTerm("lixia", 55, "gong", { bright: 0.76, pad: 0.9, events: { pluck: 0.46, chime: 0.1, drum: 0.08, wood: 0.06 }, amb: { wind: 0.32, insects: 0.32, water: 0.42, birds: 0.26 } });
  defTerm("xiaoman", 57, "yu", { bright: 0.55, pad: 0.96, events: { pluck: 0.38, chime: 0.16, drum: 0.06, wood: 0.04 }, amb: { wind: 0.22, insects: 0.52, water: 0.56 } });
  defTerm("mangzhong", 50, "gong", { bright: 0.68, pad: 0.9, cuckoo: true, events: { pluck: 0.44, chime: 0.1, drum: 0.08, wood: 0.05 }, amb: { wind: 0.24, rain: 0.44, insects: 0.3, water: 0.32, birds: 0.12 } });
  defTerm("xiazhi", 55, "zhi", { bright: 0.78, pad: 0.88, cicada: true, events: { pluck: 0.46, chime: 0.11, drum: 0.09, wood: 0.07 }, amb: { wind: 0.24, insects: 0.82, water: 0.36, birds: 0.16 } });
  defTerm("xiaoshu", 57, "yu", { bright: 0.58, pad: 0.94, cicada: true, events: { pluck: 0.4, chime: 0.14, drum: 0.06, wood: 0.05 }, amb: { wind: 0.34, insects: 0.86, water: 0.44 } });
  defTerm("dashu", 50, "yu", { bright: 0.44, pad: 1, cicada: true, events: { pluck: 0.32, chime: 0.1, drum: 0.13, wood: 0.04 }, amb: { wind: 0.42, rain: 0.82, water: 0.32, insects: 0.22, thunder: 0.72 } });
  defTerm("liqiu", 52, "shang", { bright: 0.6, pad: 0.94, events: { pluck: 0.42, chime: 0.13, drum: 0.06, wood: 0.14 }, amb: { wind: 0.46, insects: 0.36, water: 0.32, birds: 0.08 } });
  defTerm("chushu", 50, "shang", { bright: 0.58, pad: 0.94, events: { pluck: 0.4, chime: 0.14, drum: 0.06, wood: 0.12 }, amb: { wind: 0.5, water: 0.46, insects: 0.28, birds: 0.06 } });
  defTerm("bailu", 57, "yu", { bright: 0.52, pad: 0.98, events: { pluck: 0.34, chime: 0.19, drum: 0.05, wood: 0.08 }, amb: { wind: 0.26, water: 0.6, insects: 0.2 } });
  defTerm("qiufen", 55, "shang", { bright: 0.56, pad: 0.95, events: { pluck: 0.4, chime: 0.15, drum: 0.06, wood: 0.12 }, amb: { wind: 0.44, water: 0.36, insects: 0.12, birds: 0.08 } });
  defTerm("hanlu", 52, "yu", { bright: 0.5, pad: 0.97, events: { pluck: 0.34, chime: 0.15, drum: 0.055, wood: 0.15 }, amb: { wind: 0.5, water: 0.24, insects: 0.06, birds: 0.1 } });
  defTerm("shuangjiang", 50, "shang", { bright: 0.48, pad: 0.98, events: { pluck: 0.32, chime: 0.17, drum: 0.055, wood: 0.13 }, amb: { wind: 0.46, water: 0.2, snow: 0.08, birds: 0.05 } });
  defTerm("lidong", 57, "yu", { bright: 0.42, pad: 1, events: { pluck: 0.32, chime: 0.13, drum: 0.06, wood: 0.06 }, amb: { wind: 0.42, fire: 0.48, water: 0.18, snow: 0.1 } });
  defTerm("xiaoxue", 55, "yu", { bright: 0.38, pad: 1, events: { pluck: 0.3, chime: 0.15, drum: 0.05, wood: 0.05 }, amb: { wind: 0.42, snow: 0.58, fire: 0.26, water: 0.12 } });
  defTerm("daxue", 50, "yu", { bright: 0.36, pad: 1.04, events: { pluck: 0.3, chime: 0.18, drum: 0.055, wood: 0.04 }, amb: { wind: 0.44, snow: 0.74, fire: 0.32, water: 0.14 } });
  defTerm("dongzhi", 50, "yu", { bright: 0.34, pad: 1.06, events: { pluck: 0.28, chime: 0.16, drum: 0.055, wood: 0.04 }, amb: { wind: 0.32, snow: 0.56, fire: 0.58, water: 0.14 } });
  defTerm("xiaohan", 52, "yu", { bright: 0.4, pad: 1, events: { pluck: 0.32, chime: 0.15, drum: 0.055, wood: 0.05 }, amb: { wind: 0.46, snow: 0.66, fire: 0.36, birds: 0.22 } });
  defTerm("dahan", 50, "yu", { bright: 0.36, pad: 1.04, events: { pluck: 0.28, chime: 0.16, drum: 0.05, wood: 0.04 }, amb: { wind: 0.5, snow: 0.78, fire: 0.3, water: 0.08 } });
  var PAD_GAIN = 0.13;
  var AMB_GAIN = 0.3;
  var LEVELS = {
    pluck: 0.57,
    chime: 0.23,
    bell: 0.36,
    drum: 0.49,
    wood: 0.36,
    rustle: 0.36,
    drip: 0.29,
    bird: 0.26,
    cricket: 0.29,
    cicada: 0.27,
    crackle: 0.37,
    thunder: 0.48,
    tick: 0.34
  };
  var COMP_THRESHOLD = -12;
  var COMP_KNEE = 12;
  var COMP_RATIO = 2.5;
  var MASTER_TRIM = 0.923;
  var MAKEUP_GAIN = 0.784 * MASTER_TRIM;
  var REVERB_SEND = { pad: 0.42, amb: 0.14, tone: 0.6, chime: 0.95, perc: 0.28 };
  var MASTER_SOFT_KNEE = 0.7;
  function normalize(x, peak = 0.9) {
    let pk = 0;
    for (let i = 0; i < x.length; i++) {
      const a = Math.abs(x[i]);
      if (a > pk) pk = a;
    }
    if (pk < 1e-9) return x;
    const s = peak / pk;
    for (let i = 0; i < x.length; i++) x[i] *= s;
    return x;
  }
  function fadeEdges(x, sr, inSec = 4e-3, outSec = 0.05) {
    const a = Math.min(x.length, Math.max(1, Math.round(inSec * sr)));
    const b = Math.min(x.length, Math.max(1, Math.round(outSec * sr)));
    for (let i = 0; i < a; i++) x[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / a);
    for (let i = 0; i < b; i++) x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / b);
    return x;
  }
  function biquadInPlace(x, sr, type, f, q = 0.7) {
    const w0 = TAU * f / sr;
    const cw = Math.cos(w0);
    const sw = Math.sin(w0);
    const alpha = sw / (2 * q);
    let b0, b1, b2, a0, a1, a2;
    if (type === "lowpass") {
      b0 = (1 - cw) / 2;
      b1 = 1 - cw;
      b2 = (1 - cw) / 2;
      a0 = 1 + alpha;
      a1 = -2 * cw;
      a2 = 1 - alpha;
    } else if (type === "highpass") {
      b0 = (1 + cw) / 2;
      b1 = -(1 + cw);
      b2 = (1 + cw) / 2;
      a0 = 1 + alpha;
      a1 = -2 * cw;
      a2 = 1 - alpha;
    } else {
      b0 = alpha;
      b1 = 0;
      b2 = -alpha;
      a0 = 1 + alpha;
      a1 = -2 * cw;
      a2 = 1 - alpha;
    }
    b0 /= a0;
    b1 /= a0;
    b2 /= a0;
    a1 /= a0;
    a2 /= a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const xi = x[i];
      const yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = xi;
      y2 = y1;
      y1 = yi;
      x[i] = yi;
    }
    return x;
  }
  function addDampedSine(out, sr, freq, amp, { tau = 0.2, attack = 3e-3, phase = 0, start = 0 } = {}) {
    const s0 = Math.floor(start * sr);
    if (s0 >= out.length || freq <= 0 || freq >= sr * 0.45) return;
    const decay = Math.exp(-1 / (tau * sr));
    const w = TAU * freq / sr;
    const ws = Math.sin(w), wc = Math.cos(w);
    let s = Math.sin(phase), c = Math.cos(phase);
    let dec = 1;
    const attS = Math.max(1, Math.round(attack * sr));
    for (let i = 0; s0 + i < out.length; i++) {
      dec *= decay;
      const a = amp * (i < attS ? i / attS : 1) * dec;
      out[s0 + i] += a * s;
      const ns = s * wc + c * ws;
      c = c * wc - s * ws;
      s = ns;
      if ((i & 8191) === 8191) {
        const m = Math.hypot(s, c) || 1;
        s /= m;
        c /= m;
      }
    }
  }
  function synthPluck(sr, freq, { t60 = 3, bright = 0.55, seed = 1 } = {}) {
    const dur = Math.min(4, t60 + 0.45);
    const len = Math.floor(dur * sr);
    const out = new Float32Array(len);
    const N0 = sr / freq;
    const base = Math.max(3, Math.floor(N0));
    const rng = mulberry32(seed >>> 0 || 1);
    const excLen = base + 2;
    const exc = new Float32Array(excLen);
    const lpA = 0.1 + bright * 0.6;
    let lp = 0, mean = 0;
    for (let i = 0; i < excLen; i++) {
      const w = rng() * 2 - 1;
      lp += lpA * (w - lp);
      exc[i] = lp;
      mean += lp;
    }
    mean /= excLen;
    let exE = 0;
    for (let i = 0; i < excLen; i++) {
      const u = i / (excLen - 1);
      const shape = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)), 0.55) * (1 - 0.28 * u);
      const v = (exc[i] - mean) * shape;
      exc[i] = v;
      exE += v * v;
    }
    const exScale = 0.3 / (Math.sqrt(exE / excLen) || 1);
    for (let i = 0; i < excLen && i < len; i++) out[i] = exc[i] * exScale;
    const g = Math.pow(10, -3 / (t60 * freq));
    const damp = clamp(0.1 + (1 - bright) * 0.32, 0, 0.85);
    const vibFreq = 4.1 + rng() * 1.1;
    const vibDepth = 0.7 + rng() * 0.5;
    const vibDelay = 0.34, vibRamp = 0.75;
    let prevX = 0;
    const startN = base + 3;
    for (let n = startN; n < len; n++) {
      const tt = n / sr;
      const vib = vibDepth * Math.sin(TAU * vibFreq * (tt - vibDelay)) * clamp((tt - vibDelay) / vibRamp, 0, 1);
      const r = n - (N0 + vib);
      const i0 = Math.floor(r);
      const fr = r - i0;
      const a = i0 >= 0 ? out[i0] : 0;
      const b = i0 + 1 < n ? out[i0 + 1] : 0;
      const x = a + (b - a) * fr;
      const avg = 0.5 * (x + prevX);
      prevX = x;
      out[n] = g * (x + (avg - x) * damp);
    }
    const bodyA = 1 - Math.exp(-TAU * (1300 + 3e3 * bright) / sr);
    let y = 0;
    for (let n = 0; n < len; n++) {
      y += bodyA * (out[n] - y);
      out[n] = y;
    }
    fadeEdges(out, sr, 25e-4, 0.28);
    return normalize(out, 0.9);
  }
  function synthChime(sr, freq, { t60 = 3.9, kind = "chime", seed = 1 } = {}) {
    const dur = Math.min(5.2, t60 + 0.9);
    const len = Math.floor(dur * sr);
    const out = new Float32Array(len);
    const rng = mulberry32(seed >>> 0 || 1);
    const partials = kind === "bell" ? [
      [0.5, 0.22, 1.35],
      [1, 1, 1],
      [1.0025, 0.36, 1.05],
      [2, 0.4, 0.62],
      [2.76, 0.28, 0.44],
      [4.07, 0.14, 0.3],
      [5.4, 0.075, 0.2]
    ] : [
      [0.5, 0.16, 1.3],
      [1, 1, 1],
      [1.003, 0.32, 0.92],
      [2.02, 0.36, 0.58],
      [2.76, 0.24, 0.42],
      [4.18, 0.11, 0.28],
      [5.62, 0.06, 0.2]
    ];
    const attS = Math.max(1, Math.round(8e-3 * sr));
    for (const [ratio, amp, dec] of partials) {
      const f = freq * ratio;
      if (f > sr * 0.44) continue;
      const tau = t60 * dec / 6.9;
      const decay = Math.exp(-1 / (tau * sr));
      const w = TAU * f / sr;
      const ws = Math.sin(w), wc = Math.cos(w);
      const ph = rng() * TAU;
      let s = Math.sin(ph), c = Math.cos(ph);
      let decAcc = 1;
      for (let n = 0; n < len; n++) {
        decAcc *= decay;
        const a = amp * (n < attS ? n / attS : 1) * decAcc;
        out[n] += a * s;
        const ns = s * wc + c * ws;
        c = c * wc - s * ws;
        s = ns;
        if ((n & 8191) === 8191) {
          const m = Math.hypot(s, c) || 1;
          s /= m;
          c /= m;
        }
      }
    }
    const clickLen = Math.min(len, Math.round(0.02 * sr));
    let clp = 0;
    for (let i = 0; i < clickLen; i++) {
      const t = i / sr;
      const w = rng() * 2 - 1;
      clp += 0.3 * (w - clp);
      out[i] += clp * 0.1 * Math.exp(-t / 35e-4) * (1 - Math.exp(-t / 8e-4));
    }
    fadeEdges(out, sr, 4e-3, 0.6);
    return normalize(out, kind === "bell" ? 0.86 : 0.82);
  }
  function synthWood(sr, seed) {
    const rng = mulberry32(seed >>> 0 || 1);
    const f = 360 + rng() * 140;
    const len = Math.ceil(0.42 * sr);
    const out = new Float32Array(len);
    addDampedSine(out, sr, f, 1, { tau: 0.035, attack: 15e-4, phase: rng() * 0.4 });
    addDampedSine(out, sr, f * 1.63, 0.42, { tau: 0.018, attack: 1e-3 });
    addDampedSine(out, sr, f * 0.51, 0.38, { tau: 0.05, attack: 2e-3 });
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const w = rng() * 2 - 1;
      lp += 0.5 * (w - lp);
      out[i] += lp * 0.16 * Math.exp(-t / 4e-3) * (1 - Math.exp(-t / 6e-4));
    }
    fadeEdges(out, sr, 8e-4, 0.05);
    return normalize(out, 0.8);
  }
  function synthDrum(sr, seed) {
    const rng = mulberry32(seed >>> 0 || 1);
    const f = 64 + rng() * 20;
    const len = Math.ceil(1.7 * sr);
    const out = new Float32Array(len);
    let ph = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const ff = f * (1 + 0.55 * Math.exp(-t / 0.04));
      ph += TAU * ff / sr;
      const env = (1 - Math.exp(-t / 4e-3)) * Math.exp(-t / 0.26);
      out[i] += 0.95 * env * Math.sin(ph);
    }
    addDampedSine(out, sr, f * 1.55, 0.24, { tau: 0.1, attack: 3e-3 });
    addDampedSine(out, sr, f * 2.2, 0.1, { tau: 0.06, attack: 2e-3 });
    const nz = new Float32Array(len);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const w = rng() * 2 - 1;
      lp += 0.06 * (w - lp);
      nz[i] = lp;
    }
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] += nz[i] * 1.9 * Math.exp(-t / 0.035) * (1 - Math.exp(-t / 3e-3));
    }
    fadeEdges(out, sr, 2e-3, 0.3);
    return normalize(out, 0.85);
  }
  function synthDrip(sr, { big = false, seed = 1 } = {}) {
    const rng = mulberry32(seed >>> 0 || 1);
    const f0 = big ? 430 + rng() * 260 : 640 + rng() * 420;
    const dur = big ? 0.66 : 0.34;
    const len = Math.ceil(dur * sr);
    const out = new Float32Array(len);
    const drops = big ? [
      { t: 0, f: f0, a: 1, tau: 0.05 },
      { t: 0.14 + rng() * 0.05, f: f0 * (1.15 + rng() * 0.2), a: 0.42, tau: 0.038 },
      { t: 0.31 + rng() * 0.06, f: f0 * (1.05 + rng() * 0.22), a: 0.2, tau: 0.03 }
    ] : [{ t: 0, f: f0, a: 1, tau: 0.03 + rng() * 0.02 }];
    for (const d of drops) {
      const s0 = Math.floor(d.t * sr);
      let ph = 0;
      for (let i = 0; s0 + i < len; i++) {
        const t = i / sr;
        const f = d.f * (1 - 0.36 * Math.exp(-t / 0.014)) * (1 + 0.06 * Math.exp(-t / 0.05));
        ph += TAU * f / sr;
        const env = (1 - Math.exp(-t / 2e-3)) * Math.exp(-t / d.tau);
        out[s0 + i] += d.a * env * Math.sin(ph);
      }
    }
    const nz = new Float32Array(len);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const w = rng() * 2 - 1;
      lp += 0.45 * (w - lp);
      nz[i] = lp;
    }
    biquadInPlace(nz, sr, "bandpass", big ? 1700 : 2600, 0.8);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      out[i] += nz[i] * (big ? 0.5 : 0.28) * Math.exp(-t / 0.014) * (1 - Math.exp(-t / 15e-4));
    }
    fadeEdges(out, sr, 1e-3, 0.07);
    return normalize(out, 0.82);
  }
  function synthBird(sr, style, seed) {
    const rng = mulberry32(seed >>> 0 || 1);
    const notes = [];
    if (style === 3) {
      const f1 = 560 + rng() * 70;
      const f2 = 500 + rng() * 55;
      notes.push({ t: 0.02, d: 0.17, f0: f1, f1: f1 * 0.985, a: 0.72, vib: 8e-3 });
      notes.push({ t: 0.32, d: 0.22, f0: f2, f1: f2 * 0.975, a: 0.55, vib: 8e-3 });
    } else if (style === 0) {
      const n = 2 + Math.floor(rng() * 2);
      const base = 2300 + rng() * 700;
      let t = 0.01;
      for (let i = 0; i < n; i++) {
        const f0 = base * (1 + i * 0.06 + rng() * 0.05);
        notes.push({ t, d: 0.06 + rng() * 0.04, f0, f1: f0 * (1.3 + rng() * 0.15), a: 0.62 + rng() * 0.3, vib: 0.03 });
        t += 0.095 + rng() * 0.06;
      }
    } else if (style === 1) {
      const base = 3e3 + rng() * 700;
      let t = 0.01;
      for (let i = 0; i < 2; i++) {
        const f0 = base * (1 - i * 0.1);
        notes.push({ t, d: 0.11 + rng() * 0.05, f0, f1: f0 * (0.66 + rng() * 0.06), a: 0.6 + rng() * 0.25, vib: 0.025 });
        t += 0.17 + rng() * 0.07;
      }
    } else {
      const base = 2700 + rng() * 600;
      const n = 5 + Math.floor(rng() * 3);
      let t = 0.01;
      for (let i = 0; i < n; i++) {
        notes.push({ t, d: 0.042, f0: base * (i % 2 ? 0.86 : 1), f1: base * (i % 2 ? 0.8 : 1.28), a: 0.4 + 0.22 * (1 - i / n), vib: 0.02 });
        t += 0.064;
      }
    }
    const total = notes.reduce((m, nt) => Math.max(m, nt.t + nt.d), 0) + 0.12;
    const len = Math.ceil(total * sr);
    const out = new Float32Array(len);
    for (const nt of notes) {
      const s0 = Math.floor(nt.t * sr);
      const nS = Math.floor(nt.d * sr);
      let ph = 0;
      for (let i = 0; i < nS && s0 + i < len; i++) {
        const u = i / nS;
        const t = i / sr;
        const f = nt.f0 + (nt.f1 - nt.f0) * u + Math.sin(TAU * 31 * t) * nt.f0 * nt.vib;
        ph += TAU * f / sr;
        const env = Math.pow(Math.sin(Math.PI * u), 0.72) * (0.72 + 0.28 * Math.sin(Math.PI * u * 2));
        out[s0 + i] += nt.a * env * Math.sin(ph);
      }
    }
    fadeEdges(out, sr, 4e-3, 0.04);
    return normalize(out, style === 3 ? 0.55 : 0.5);
  }
  function synthCricket(sr, style, seed) {
    const rng = mulberry32(seed >>> 0 || 1);
    if (style === "cicada") {
      const dur = 1.3 + rng() * 1;
      const len2 = Math.ceil(dur * sr);
      const out2 = new Float32Array(len2);
      const f1 = 5800 + rng() * 500;
      const f2 = f1 + 240 + rng() * 160;
      const amRate = 78 + rng() * 26;
      let p1 = 0, p2 = 0;
      for (let i = 0; i < len2; i++) {
        const t = i / sr;
        p1 += TAU * f1 / sr;
        p2 += TAU * f2 / sr;
        const trem = 0.5 + 0.5 * Math.sin(TAU * amRate * t);
        const env = Math.min(1, t / 0.3) * Math.min(1, (dur - t) / 0.5) * (0.78 + 0.22 * Math.sin(TAU * 0.7 * t));
        out2[i] = env * (0.5 + 0.5 * trem) * (0.6 * Math.sin(p1) + 0.4 * Math.sin(p2));
      }
      return normalize(fadeEdges(out2, sr, 0.04, 0.18), 0.42);
    }
    const katydid = style === "katydid";
    const count = katydid ? 4 + Math.floor(rng() * 3) : 6 + Math.floor(rng() * 6);
    const period = katydid ? 0.135 + rng() * 0.045 : 0.045 + rng() * 0.013;
    const pd = katydid ? 0.055 + rng() * 0.015 : 0.016 + rng() * 5e-3;
    const base = katydid ? 2800 + rng() * 400 : 4200 + rng() * 1e3;
    const total = 0.03 + count * period + 0.1;
    const len = Math.ceil(total * sr);
    const out = new Float32Array(len);
    for (let k = 0; k < count; k++) {
      const t0 = 0.02 + k * period;
      const s0 = Math.floor(t0 * sr);
      const nS = Math.floor(pd * sr);
      const f = base * (1 + (rng() - 0.5) * 0.04);
      const amp = 0.65 + rng() * 0.35;
      let ph = 0;
      for (let i = 0; i < nS && s0 + i < len; i++) {
        const u = i / nS;
        ph += TAU * f / sr;
        const e = Math.pow(Math.sin(Math.PI * u), 1.15);
        out[s0 + i] += amp * e * (Math.sin(ph) + 0.22 * Math.sin(2 * ph));
      }
    }
    fadeEdges(out, sr, 4e-3, 0.04);
    return normalize(out, 0.5);
  }
  function synthCrackle(sr, seed) {
    const rng = mulberry32(seed >>> 0 || 1);
    const len = Math.ceil(0.16 * sr);
    const nz = new Float32Array(len);
    const tau = 35e-4 + rng() * 8e-3;
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const w = rng() * 2 - 1;
      lp += 0.55 * (w - lp);
      nz[i] = (w - lp * 0.5) * Math.exp(-t / tau) * (1 - Math.exp(-t / 6e-4));
    }
    biquadInPlace(nz, sr, "bandpass", 1700 + rng() * 1400, 0.7);
    let pk = 0;
    for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(nz[i]));
    const s = 0.85 / (pk || 1);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) out[i] = nz[i] * s;
    addDampedSine(out, sr, 150 + rng() * 190, 0.5, { tau: 0.018, attack: 1e-3, phase: rng() * 2 });
    fadeEdges(out, sr, 6e-4, 0.04);
    return normalize(out, 0.72);
  }
  function synthRustle(sr, seed) {
    const rng = mulberry32(seed >>> 0 || 1);
    const dur = 0.78;
    const len = Math.ceil(dur * sr);
    const grains = [];
    const nG = 4 + Math.floor(rng() * 4);
    for (let k = 0; k < nG; k++) grains.push({ t: 0.03 + rng() * 0.38, w: 0.035 + rng() * 0.06, a: 0.4 + rng() * 0.6 });
    const chans = [];
    for (let ch = 0; ch < 2; ch++) {
      const crng = mulberry32(seed * 31 + ch * 7 + 3 >>> 0);
      const nz = new Float32Array(len);
      for (let i = 0; i < len; i++) nz[i] = crng() * 2 - 1;
      const b1 = nz.slice();
      biquadInPlace(b1, sr, "bandpass", 2600 + ch * 300, 0.55);
      const b2 = nz.slice();
      biquadInPlace(b2, sr, "bandpass", 5200 + ch * 400, 0.8);
      const x = new Float32Array(len);
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        let env = 0.12 * Math.exp(-t / 0.28);
        for (const g of grains) {
          const u = t - g.t;
          if (u > -0.04 && u < 0.26) env += g.a * Math.exp(-(u * u) / (2 * g.w * g.w));
        }
        env *= 1 - Math.exp(-t / 0.012);
        x[i] = (b1[i] * 0.8 + b2[i] * 0.42) * env;
      }
      fadeEdges(x, sr, 5e-3, 0.12);
      chans.push(x);
    }
    let pk = 0;
    for (const x of chans) for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(x[i]));
    const s = 0.58 / (pk || 1);
    for (const x of chans) for (let i = 0; i < len; i++) x[i] *= s;
    return chans;
  }
  function synthThunder(sr, seed) {
    const rng = mulberry32(seed >>> 0 || 1);
    const dur = 4;
    const len = Math.ceil(dur * sr);
    const swells = [
      { t: 0.08, w: 0.42, a: 1 },
      { t: 0.55 + rng() * 0.25, w: 0.65, a: 0.72 },
      { t: 1.35 + rng() * 0.45, w: 0.85, a: 0.5 },
      { t: 2.35 + rng() * 0.5, w: 1, a: 0.28 }
    ];
    const envArr = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      let e = 0;
      for (const s2 of swells) {
        const u = t - s2.t;
        if (u > 0) e += s2.a * Math.exp(-u / s2.w) * (1 - Math.exp(-u / 0.07));
      }
      envArr[i] = e;
    }
    const chans = [];
    for (let ch = 0; ch < 2; ch++) {
      const crng = mulberry32(seed * 97 + ch * 13 + 5 >>> 0);
      const low = new Float32Array(len);
      let brown = 0, lp1 = 0, lp2 = 0;
      for (let i = 0; i < len; i++) {
        const w = crng() * 2 - 1;
        brown = (brown + 0.02 * w) / 1.02;
        lp1 += 0.022 * (brown - lp1);
        lp2 += 0.022 * (lp1 - lp2);
        low[i] = lp2 * 9;
      }
      const mid = new Float32Array(len);
      for (let i = 0; i < len; i++) mid[i] = crng() * 2 - 1;
      biquadInPlace(mid, sr, "bandpass", 155 + ch * 12, 0.8);
      const crack = new Float32Array(len);
      for (let i = 0; i < len; i++) crack[i] = crng() * 2 - 1;
      biquadInPlace(crack, sr, "bandpass", 900, 0.7);
      const x = new Float32Array(len);
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const env = envArr[i];
        const sub = Math.sin(TAU * (46 + 4 * Math.sin(TAU * 0.11 * t + ch * 0.8)) * t);
        const crackEnv = Math.exp(-t / 0.09) * (1 - Math.exp(-t / 0.012)) * (0.55 + 0.45 * Math.exp(-t / 0.5));
        x[i] = (low[i] + mid[i] * 0.42 * (0.55 + 0.45 * Math.exp(-t / 0.9)) + crack[i] * 0.55 * crackEnv + sub * 0.42) * env;
      }
      fadeEdges(x, sr, 0.02, 1.1);
      chans.push(x);
    }
    let pk = 0;
    for (const x of chans) for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(x[i]));
    const s = 0.9 / (pk || 1);
    for (const x of chans) for (let i = 0; i < len; i++) x[i] *= s;
    return chans;
  }
  function synthTick(sr, seed) {
    const rng = mulberry32(seed >>> 0 || 1);
    const len = Math.ceil(0.16 * sr);
    const out = new Float32Array(len);
    addDampedSine(out, sr, 250 + rng() * 90, 1, { tau: 0.02, attack: 15e-4 });
    addDampedSine(out, sr, 520 + rng() * 120, 0.3, { tau: 0.01, attack: 1e-3 });
    const nz = new Float32Array(len);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const w = rng() * 2 - 1;
      lp += 0.12 * (w - lp);
      nz[i] = lp * Math.exp(-t / 5e-3) * (1 - Math.exp(-t / 6e-4));
    }
    biquadInPlace(nz, sr, "lowpass", 1e3, 0.7);
    let pk = 0;
    for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(nz[i]));
    const s = 0.7 / (pk || 1);
    for (let i = 0; i < len; i++) out[i] += nz[i] * s;
    fadeEdges(out, sr, 1e-3, 0.05);
    return normalize(out, 0.75);
  }
  function makeNoisePair(sr, type, seconds, seed) {
    const len = Math.round(seconds * sr);
    const fade = Math.round(0.4 * sr);
    const raw = new Float32Array(len + fade);
    const out = new Float32Array(len);
    const chans = [];
    for (let ch = 0; ch < 2; ch++) {
      const rng = mulberry32(seed + ch * 1013 >>> 0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      let brown = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = rng() * 2 - 1;
        if (type === "white") {
          raw[i] = w * 0.7;
        } else if (type === "pink") {
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856;
          b4 = 0.55 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.016898;
          raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
          b6 = w * 0.115926;
        } else {
          brown = (brown + 0.02 * w) / 1.02;
          raw[i] = brown * 3.2;
        }
      }
      for (let i = 0; i < len; i++) {
        if (i < fade) {
          const t = i / fade;
          out[i] = raw[i] * t + raw[len + i] * (1 - t);
        } else {
          out[i] = raw[i];
        }
      }
      chans.push(out.slice());
    }
    return chans;
  }
  function makeReverbIR(sr, { t60 = 2.7, seconds = 3.2, seed = 20903 } = {}) {
    const len = Math.ceil(seconds * sr);
    const chans = [];
    const taps = [
      [0.013, 0.5],
      [0.021, -0.36],
      [0.032, 0.3],
      [0.047, 0.22],
      [0.063, -0.17],
      [0.083, 0.12]
    ];
    for (let ch = 0; ch < 2; ch++) {
      const rng = mulberry32(seed + ch * 977 >>> 0);
      const x = new Float32Array(len);
      let lp = 0;
      let hpLp = 0;
      const lpA = 1 - Math.exp(-TAU * 3400 / sr);
      const hpA = 1 - Math.exp(-TAU * 110 / sr);
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const w = rng() * 2 - 1;
        lp += lpA * (w - lp);
        hpLp += hpA * (lp - hpLp);
        let v = (lp - hpLp) * Math.exp(-6.9 * t / t60);
        if (ch === 1) v *= 0.97;
        x[i] = v * (1 - Math.exp(-t / 0.014));
      }
      for (let k = 0; k < taps.length; k++) {
        const [tt, aa] = taps[(k + ch * 2) % taps.length];
        const s0 = Math.floor((tt + ch * 4e-3) * sr);
        if (s0 < len) x[s0] += aa * 0.55;
      }
      fadeEdges(x, sr, 2e-3, 0.25);
      let e = 0;
      for (let i = 0; i < len; i++) e += x[i] * x[i];
      const s = 1 / Math.sqrt(e || 1);
      for (let i = 0; i < len; i++) x[i] *= s;
      chans.push(x);
    }
    return chans;
  }
  function makeLimiterCurve(n = 4097) {
    const curve = new Float32Array(n);
    const knee = MASTER_SOFT_KNEE;
    for (let i = 0; i < n; i++) {
      const x = i / (n - 1) * 2 - 1;
      const a = Math.abs(x);
      let y;
      if (a <= knee) y = a;
      else y = knee + (1 - knee) * Math.tanh((a - knee) / (1 - knee));
      curve[i] = x < 0 ? -y : y;
    }
    return curve;
  }
  function makeAudioBuffer(ctx, chans, sr) {
    const len = chans[0].length;
    const buf = ctx.createBuffer(chans.length, len, sr);
    for (let c = 0; c < chans.length; c++) buf.getChannelData(c).set(chans[c]);
    return buf;
  }
  function getMonoBuffer(ctx, graph, key, synthFn) {
    let b = graph.cache.get(key);
    if (b) return b;
    const data = synthFn(ctx.sampleRate);
    const chans = Array.isArray(data) ? data : [data];
    b = makeAudioBuffer(ctx, chans, ctx.sampleRate);
    graph.cache.set(key, b);
    return b;
  }
  var NOISE_SECONDS = 7;
  function getNoise(ctx, graph, type) {
    const key = "noise:" + type;
    let b = graph.cache.get(key);
    if (b) return b;
    const seed = type === "pink" ? 19088743 : type === "brown" ? 36984440 : 54880137;
    b = makeAudioBuffer(ctx, makeNoisePair(ctx.sampleRate, type, NOISE_SECONDS, seed), ctx.sampleRate);
    graph.cache.set(key, b);
    return b;
  }
  function buildGraph(ctx, { raw = false } = {}) {
    const sr = ctx.sampleRate;
    const g = { ctx, sr, cache: /* @__PURE__ */ new Map() };
    const mix = ctx.createGain();
    mix.gain.value = 1;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 30;
    hp.Q.value = 0.7;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = COMP_THRESHOLD;
    comp.knee.value = COMP_KNEE;
    comp.ratio.value = COMP_RATIO;
    comp.attack.value = 0.02;
    comp.release.value = 0.35;
    const makeup = ctx.createGain();
    makeup.gain.value = raw ? 1 : MAKEUP_GAIN;
    const limiter = ctx.createWaveShaper();
    if (raw) {
      comp.threshold.value = 0;
      comp.knee.value = 0;
      comp.ratio.value = 1;
      limiter.curve = null;
      limiter.oversample = "none";
    } else {
      limiter.curve = makeLimiterCurve();
      limiter.oversample = "2x";
    }
    const master = ctx.createGain();
    master.gain.value = 0;
    mix.connect(hp);
    hp.connect(comp);
    comp.connect(makeup);
    makeup.connect(limiter);
    limiter.connect(master);
    master.connect(ctx.destination);
    const convolver = ctx.createConvolver();
    convolver.normalize = false;
    convolver.buffer = makeAudioBuffer(ctx, makeReverbIR(sr), sr);
    const reverbIn = ctx.createGain();
    reverbIn.gain.value = 1;
    const reverbWet = ctx.createGain();
    reverbWet.gain.value = 1;
    reverbIn.connect(convolver);
    convolver.connect(reverbWet);
    reverbWet.connect(mix);
    g.mix = mix;
    g.hp = hp;
    g.comp = comp;
    g.makeup = makeup;
    g.limiter = limiter;
    g.master = master;
    g.convolver = convolver;
    g.reverbIn = reverbIn;
    g.reverbWet = reverbWet;
    function makeBus(send) {
      const input = ctx.createGain();
      input.gain.value = 1;
      input.connect(mix);
      if (send > 0) {
        const s = ctx.createGain();
        s.gain.value = send;
        input.connect(s);
        s.connect(reverbIn);
      }
      return input;
    }
    g.pad = makeBus(REVERB_SEND.pad);
    g.amb = makeBus(REVERB_SEND.amb);
    g.tone = makeBus(REVERB_SEND.tone);
    g.chime = makeBus(REVERB_SEND.chime);
    g.perc = makeBus(REVERB_SEND.perc);
    g.dispose = function dispose() {
      const nodes = [mix, hp, comp, makeup, limiter, master, convolver, reverbIn, reverbWet, g.pad, g.amb, g.tone, g.chime, g.perc];
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch (e) {
        }
      }
      g.cache.clear();
    };
    return g;
  }
  function playBuffer(ctx, graph, buffer, when, gain, pan, busName) {
    const t = Math.max(1e-3, when || 0);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = gain;
    let p = null;
    try {
      src.connect(g);
      if (typeof ctx.createStereoPanner === "function") {
        p = ctx.createStereoPanner();
        p.pan.value = clamp(pan || 0, -1, 1);
        g.connect(p);
        p.connect(graph[busName] || graph.tone);
      } else {
        g.connect(graph[busName] || graph.tone);
      }
      src.start(t);
      src.stop(t + buffer.duration + 0.08);
    } catch (e) {
      try {
        src.disconnect();
        g.disconnect();
        if (p) p.disconnect();
      } catch (e2) {
      }
      return null;
    }
    src.onended = function() {
      try {
        src.disconnect();
        g.disconnect();
        if (p) p.disconnect();
      } catch (e) {
      }
    };
    return src;
  }
  function triggerPluck(ctx, graph, when, midi, { gain = 1, pan = 0, brightness = 0.55 } = {}) {
    const tone = brightness < 0.45 ? 0 : brightness < 0.62 ? 1 : 2;
    const b = getMonoBuffer(ctx, graph, `pluck:${midi}:${tone}`, (sr) => {
      const bv = [0.36, 0.55, 0.74][tone];
      const lowBoost = clamp((52 - midi) / 14, 0, 1);
      const t60 = 2.55 + bv * 0.95 + lowBoost * 0.5;
      return synthPluck(sr, midiToHz(midi), { t60, bright: bv, seed: 101 + midi * 37 });
    });
    return playBuffer(ctx, graph, b, when, LEVELS.pluck * gain, pan, "tone");
  }
  function triggerChime(ctx, graph, when, midi, { gain = 1, pan = 0, kind = "chime" } = {}) {
    const b = getMonoBuffer(
      ctx,
      graph,
      `${kind}:${midi}`,
      (sr) => synthChime(sr, midiToHz(midi), { kind, seed: 211 + midi * 53, t60: kind === "bell" ? 4.6 : 3.9 })
    );
    return playBuffer(ctx, graph, b, when, (kind === "bell" ? LEVELS.bell : LEVELS.chime) * gain, pan, "chime");
  }
  function triggerDrum(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
    const b = getMonoBuffer(ctx, graph, `drum:${variant}`, (sr) => synthDrum(sr, 3001 + variant * 71));
    return playBuffer(ctx, graph, b, when, LEVELS.drum * gain, pan, "perc");
  }
  function triggerWood(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
    const b = getMonoBuffer(ctx, graph, `wood:${variant}`, (sr) => synthWood(sr, 4001 + variant * 67));
    return playBuffer(ctx, graph, b, when, LEVELS.wood * gain, pan, "perc");
  }
  function triggerRustle(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
    const b = getMonoBuffer(ctx, graph, `rustle:${variant}`, (sr) => synthRustle(sr, 5001 + variant * 83));
    return playBuffer(ctx, graph, b, when, LEVELS.rustle * gain, pan, "tone");
  }
  function triggerDrip(ctx, graph, when, { gain = 1, pan = 0, variant = 0, big = false } = {}) {
    const b = getMonoBuffer(ctx, graph, `drip:${big ? "big" : "sm"}:${variant}`, (sr) => synthDrip(sr, { big, seed: 6001 + variant * 59 }));
    return playBuffer(ctx, graph, b, when, LEVELS.drip * gain, pan, "tone");
  }
  function triggerBird(ctx, graph, when, { gain = 1, pan = 0, style = 0, variant = 0 } = {}) {
    const b = getMonoBuffer(ctx, graph, `bird:${style}:${variant}`, (sr) => synthBird(sr, style, 7001 + variant * 47));
    return playBuffer(ctx, graph, b, when, LEVELS.bird * gain, pan, "tone");
  }
  function triggerCricket(ctx, graph, when, { gain = 1, pan = 0, style = "cricket", variant = 0 } = {}) {
    const b = getMonoBuffer(ctx, graph, `cricket:${style}:${variant}`, (sr) => synthCricket(sr, style, 8001 + variant * 61));
    const lvl = style === "cicada" ? LEVELS.cicada : LEVELS.cricket;
    return playBuffer(ctx, graph, b, when, lvl * gain, pan, "tone");
  }
  function triggerCrackle(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
    const b = getMonoBuffer(ctx, graph, `crackle:${variant}`, (sr) => synthCrackle(sr, 9001 + variant * 43));
    return playBuffer(ctx, graph, b, when, LEVELS.crackle * gain, pan, "perc");
  }
  function triggerThunder(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
    const b = getMonoBuffer(ctx, graph, `thunder:${variant}`, (sr) => synthThunder(sr, 11001 + variant * 89));
    return playBuffer(ctx, graph, b, when, LEVELS.thunder * gain, pan, "perc");
  }
  function triggerTick(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
    const b = getMonoBuffer(ctx, graph, `tick:${variant}`, (sr) => synthTick(sr, 12001 + variant * 31));
    return playBuffer(ctx, graph, b, when, LEVELS.tick * gain, pan, "tone");
  }
  var AMB_COMPONENTS = [
    // 风：低频主体 + 较高“气声”，两者不同步摆动 → 阵风
    // base 标定：权重=1 时该 key 的环境层原始 RMS（rawMix）≈0.068（wind）/0.056（rain）/0.050（snow）
    // /0.042（insects）/0.048（water）/0.050（fire）——见 tools/audio-stems.mjs 实测。
    { key: "wind", weight: 0.78, base: 2.25, buf: "pink", filter: { type: "bandpass", f: 330, q: 0.7 }, amp: { rate: 0.07, depth: 0.45 }, freq: { rate: 0.052, depth: 120 } },
    { key: "wind", weight: 0.34, base: 2.25, buf: "pink", filter: { type: "bandpass", f: 880, q: 1.15 }, amp: { rate: 0.11, depth: 0.62 }, freq: { rate: 0.083, depth: 180 } },
    // 雨：宽频雨幕 + 低处雨雾
    { key: "rain", weight: 0.62, base: 1.12, buf: "white", filter: { type: "bandpass", f: 2700, q: 0.45 }, amp: { rate: 0.17, depth: 0.2 }, freq: null },
    { key: "rain", weight: 0.42, base: 1.12, buf: "pink", filter: { type: "bandpass", f: 540, q: 0.7 }, amp: { rate: 0.09, depth: 0.28 }, freq: null },
    // 雪：高处细碎“沙”声 + 低处闷空气
    { key: "snow", weight: 0.4, base: 1.13, buf: "white", filter: { type: "bandpass", f: 5400, q: 0.5 }, amp: { rate: 0.13, depth: 0.35 }, freq: null },
    { key: "snow", weight: 0.62, base: 1.13, buf: "pink", filter: { type: "lowpass", f: 560, q: 0.8 }, amp: { rate: 0.06, depth: 0.35 }, freq: null },
    // 水：湖面轻拍 + 细碎水光
    { key: "water", weight: 0.74, base: 2.55, buf: "pink", filter: { type: "bandpass", f: 470, q: 1.1 }, amp: { rate: 0.125, depth: 0.55 }, freq: { rate: 0.071, depth: 110 } },
    { key: "water", weight: 0.24, base: 2.55, buf: "white", filter: { type: "bandpass", f: 1900, q: 0.9 }, amp: { rate: 0.19, depth: 0.62 }, freq: null },
    // 虫底：很轻的高频夜气（蟋蟀/蝉事件之外的一层薄雾）
    { key: "insects", weight: 0.26, base: 1.35, buf: "white", filter: { type: "bandpass", f: 4500, q: 4.5 }, amp: { rate: 0.21, depth: 0.5 }, freq: null },
    // 炉火：极低暖噪（噼啪事件之外的“炉膛”）
    { key: "fire", weight: 0.74, base: 1.33, buf: "brown", filter: { type: "lowpass", f: 150, q: 0.7 }, amp: { rate: 0.23, depth: 0.45 }, freq: null }
  ];
  function createAmbience(ctx, graph) {
    const comps = [];
    let started = false;
    for (const def of AMB_COMPONENTS) {
      const src = ctx.createBufferSource();
      src.buffer = getNoise(ctx, graph, def.buf);
      src.loop = true;
      const flt = ctx.createBiquadFilter();
      flt.type = def.filter.type;
      flt.frequency.value = def.filter.f;
      flt.Q.value = def.filter.q || 0.7;
      const mod = ctx.createGain();
      mod.gain.value = 1;
      const env = ctx.createGain();
      env.gain.value = 0;
      src.connect(flt);
      flt.connect(mod);
      mod.connect(env);
      env.connect(graph.amb);
      const lfos = [];
      if (def.amp) {
        const o = ctx.createOscillator();
        o.frequency.value = def.amp.rate;
        const d = ctx.createGain();
        d.gain.value = def.amp.depth;
        o.connect(d);
        d.connect(mod.gain);
        lfos.push(o);
      }
      if (def.freq) {
        const o = ctx.createOscillator();
        o.frequency.value = def.freq.rate;
        const d = ctx.createGain();
        d.gain.value = def.freq.depth;
        o.connect(d);
        d.connect(flt.frequency);
        lfos.push(o);
      }
      comps.push({ def, src, flt, mod, env, lfos });
    }
    return {
      start(when) {
        if (started) return;
        started = true;
        const t = Math.max(0, when || 0);
        for (const c of comps) {
          try {
            c.src.start(t);
          } catch (e) {
          }
          for (const o of c.lfos) {
            try {
              o.start(t);
            } catch (e) {
            }
          }
        }
      },
      setProfile(profile, when, tau) {
        const t = Math.max(1e-3, when || 0);
        for (const c of comps) {
          const v = profile.amb[c.def.key] || 0;
          const target = c.def.base * c.def.weight * v * AMB_GAIN;
          c.env.gain.setTargetAtTime(target, t, tau);
        }
      },
      dispose() {
        for (const c of comps) {
          try {
            c.src.stop();
          } catch (e) {
          }
          for (const o of c.lfos) {
            try {
              o.stop();
            } catch (e) {
            }
          }
          for (const n of [c.src, c.flt, c.mod, c.env]) {
            try {
              n.disconnect();
            } catch (e) {
            }
          }
        }
        comps.length = 0;
        started = false;
      }
    };
  }
  var PAD_VOICES = [
    { semi: -12, wave: "sawtooth", gain: 0.34, detune: -2 },
    { semi: 0, wave: "triangle", gain: 0.55, detune: 2 },
    { semi: 7, wave: "sawtooth", gain: 0.22, detune: -4 },
    { semi: 12, wave: "triangle", gain: 0.3, detune: 3 },
    { semi: 19, wave: "sine", gain: 0.14, detune: 0 }
  ];
  function createPad(ctx, graph) {
    const env = ctx.createGain();
    env.gain.value = 0;
    env.connect(graph.pad);
    const groups = [];
    const oscs = [];
    const lfos = [];
    const groupCfg = [
      { pan: -0.38, detune: -5, lfoRate: 0.043, ampRate: 0.067 },
      { pan: 0.38, detune: 5, lfoRate: 0.059, ampRate: 0.051 }
    ];
    for (const gc of groupCfg) {
      const g = ctx.createGain();
      g.gain.value = 0.9;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 420;
      lp.Q.value = 0.55;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 52;
      hp.Q.value = 0.7;
      g.connect(lp);
      lp.connect(hp);
      if (typeof ctx.createStereoPanner === "function") {
        const pan = ctx.createStereoPanner();
        pan.pan.value = gc.pan;
        hp.connect(pan);
        pan.connect(env);
        groups.push({ g, lp, hp, pan, voices: [] });
      } else {
        hp.connect(env);
        groups.push({ g, lp, hp, pan: null, voices: [] });
      }
      const grp = groups[groups.length - 1];
      for (const v of PAD_VOICES) {
        const osc = ctx.createOscillator();
        osc.type = v.wave;
        osc.frequency.value = 146.83;
        osc.detune.value = gc.detune + v.detune;
        const vg = ctx.createGain();
        vg.gain.value = v.gain;
        osc.connect(vg);
        vg.connect(g);
        oscs.push(osc);
        grp.voices.push({ osc, vg, semi: v.semi });
      }
      const fl = ctx.createOscillator();
      fl.frequency.value = gc.lfoRate;
      const fd = ctx.createGain();
      fd.gain.value = 85;
      fl.connect(fd);
      fd.connect(lp.frequency);
      lfos.push(fl);
      const al = ctx.createOscillator();
      al.frequency.value = gc.ampRate;
      const ad = ctx.createGain();
      ad.gain.value = 0.1;
      al.connect(ad);
      ad.connect(g.gain);
      lfos.push(al);
    }
    return {
      start(when) {
        const t = Math.max(0, when || 0);
        for (const o of oscs) {
          try {
            o.start(t);
          } catch (e) {
          }
        }
        for (const o of lfos) {
          try {
            o.start(t);
          } catch (e) {
          }
        }
      },
      setProfile(profile, when, tau) {
        const t = Math.max(1e-3, when || 0);
        const cutoff = 140 + profile.brightness * 720;
        for (const grp of groups) {
          grp.lp.frequency.setTargetAtTime(cutoff, t, tau);
          for (const v of grp.voices) {
            v.osc.frequency.setTargetAtTime(midiToHz(profile.root + v.semi), t, tau * 1.08);
          }
        }
        env.gain.setTargetAtTime(PAD_GAIN * profile.pad, t, tau);
      },
      dispose() {
        for (const o of oscs) {
          try {
            o.stop();
          } catch (e) {
          }
        }
        for (const o of lfos) {
          try {
            o.stop();
          } catch (e) {
          }
        }
        for (const grp of groups) {
          for (const n of [grp.g, grp.lp, grp.hp, grp.pan, ...grp.voices.map((v) => v.vg), ...grp.voices.map((v) => v.osc)]) {
            if (n) {
              try {
                n.disconnect();
              } catch (e) {
              }
            }
          }
        }
        for (const o of lfos) {
          try {
            o.disconnect();
          } catch (e) {
          }
        }
        try {
          env.disconnect();
        } catch (e) {
        }
        groups.length = 0;
        oscs.length = 0;
        lfos.length = 0;
      }
    };
  }
  function applyProfileTo(amb, pad, profile, when, fade) {
    const tau = Math.max(0.02, fade / 3.4);
    amb.setProfile(profile, when, tau);
    pad.setProfile(profile, when, tau * 1.08);
  }
  function makePools(profile) {
    const semis = MODES[profile.mode] || MODES.gong;
    const root = profile.root;
    const pluck = [];
    const chime = [];
    for (const oct of [-1, 0]) {
      for (const s of semis) {
        const m = root + oct * 12 + s;
        if (m >= root - 12 && m <= root + 10) pluck.push(m);
      }
    }
    for (const oct of [1, 2]) {
      for (const s of semis) {
        const m = root + oct * 12 + s;
        if (m >= root + 12 && m <= root + 28) chime.push(m);
      }
    }
    pluck.sort((a, b) => a - b);
    chime.sort((a, b) => a - b);
    const nearest = (target) => {
      let best = chime[0];
      let bd = 1e9;
      for (const m of chime) {
        const d = Math.abs(m - target);
        if (d < bd) {
          bd = d;
          best = m;
        }
      }
      return best;
    };
    return { pluck, chime, bell: nearest(root + 19), open: nearest(root + 24) };
  }
  function makeState() {
    return { pluckIdx: null, chimeIdx: null, pluckSide: 1 };
  }
  function pickPluck(pools, state, rng) {
    const n = pools.pluck.length;
    if (state.pluckIdx == null) {
      state.pluckIdx = Math.min(n - 1, 2 + Math.floor(rng() * 4));
    } else {
      const steps = [-2, -1, -1, 0, 1, 1, 2];
      state.pluckIdx = clamp(state.pluckIdx + steps[Math.floor(rng() * steps.length)], 0, n - 1);
    }
    return pools.pluck[state.pluckIdx];
  }
  function pickChime(pools, state, rng) {
    const n = pools.chime.length;
    const lo = Math.min(n - 1, 5);
    if (state.chimeIdx == null) {
      state.chimeIdx = Math.min(n - 1, lo + Math.floor(rng() * Math.max(1, n - lo)));
    } else {
      const steps = [-2, -1, 0, 1, 1, 2];
      state.chimeIdx = clamp(state.chimeIdx + steps[Math.floor(rng() * steps.length)], Math.max(0, lo - 2), n - 1);
    }
    return pools.chime[state.chimeIdx];
  }
  function eventRates(profile) {
    const a = profile.amb;
    return {
      pluck: profile.events.pluck,
      chime: profile.events.chime,
      drum: profile.events.drum,
      wood: profile.events.wood,
      drip: a.rain * 2.4,
      bird: a.birds * 0.95,
      cricket: a.insects * 1.5,
      crackle: a.fire * 3.2,
      thunder: a.thunder > 0.35 ? 0.12 : 0
    };
  }
  function fireEvent(ctx, graph, kind, when, profile, pools, state, rng, opt = {}) {
    const t = Math.max(2e-3, when);
    switch (kind) {
      case "pluck": {
        const midi = pickPluck(pools, state, rng);
        const vel = 0.62 + rng() * 0.3;
        state.pluckSide = -(state.pluckSide || 1);
        const pan = state.pluckSide * (0.18 + rng() * 0.16) + (rng() - 0.5) * 0.06;
        triggerPluck(ctx, graph, t, midi, { gain: vel, pan, brightness: profile.brightness });
        return midi;
      }
      case "chime": {
        const midi = pickChime(pools, state, rng);
        triggerChime(ctx, graph, t, midi, { gain: 0.5 + rng() * 0.3, pan: (rng() * 2 - 1) * 0.45, kind: "chime" });
        return midi;
      }
      case "bell": {
        const midi = opt.midi != null ? opt.midi : pools.bell;
        triggerChime(ctx, graph, t, midi, {
          gain: opt.gain != null ? opt.gain : 0.62,
          pan: opt.pan != null ? opt.pan : (rng() * 2 - 1) * 0.18,
          kind: "bell"
        });
        return midi;
      }
      case "drum": {
        triggerDrum(ctx, graph, t, { gain: 0.7 + rng() * 0.3, pan: (rng() * 2 - 1) * 0.14, variant: Math.floor(rng() * 3) });
        return;
      }
      case "wood": {
        if (rng() < 0.64) {
          triggerWood(ctx, graph, t, { gain: 0.42 + rng() * 0.24, pan: (rng() * 2 - 1) * 0.38, variant: Math.floor(rng() * 3) });
        } else {
          triggerRustle(ctx, graph, t, { gain: 0.42 + rng() * 0.2, pan: (rng() * 2 - 1) * 0.5, variant: Math.floor(rng() * 3) });
        }
        return;
      }
      case "drip":
        triggerDrip(ctx, graph, t, { gain: 0.34 + rng() * 0.32, pan: (rng() * 2 - 1) * 0.55, variant: Math.floor(rng() * 6), big: false });
        return;
      case "bird": {
        let style = Math.floor(rng() * 4);
        if (style === 3 && !profile.cuckoo) style = Math.floor(rng() * 3);
        triggerBird(ctx, graph, t, { gain: 0.36 + rng() * 0.28, pan: (rng() * 2 - 1) * 0.62, style, variant: style * 2 + Math.floor(rng() * 2) });
        return;
      }
      case "cricket": {
        if (profile.cicada && rng() < 0.45) {
          triggerCricket(ctx, graph, t, { gain: 0.34 + rng() * 0.2, pan: (rng() * 2 - 1) * 0.55, style: "cicada", variant: Math.floor(rng() * 3) });
        } else {
          const katydid = rng() < 0.32;
          triggerCricket(ctx, graph, t, { gain: 0.42 + rng() * 0.24, pan: (rng() * 2 - 1) * 0.62, style: katydid ? "katydid" : "cricket", variant: Math.floor(rng() * 4) });
        }
        return;
      }
      case "crackle":
        triggerCrackle(ctx, graph, t, { gain: 0.28 + rng() * 0.5, pan: (rng() * 2 - 1) * 0.3, variant: Math.floor(rng() * 6) });
        return;
      case "thunder":
        triggerThunder(ctx, graph, t, { gain: 0.72 + rng() * 0.16, pan: (rng() * 2 - 1) * 0.16, variant: Math.floor(rng() * 2) });
        return;
      default:
    }
  }
  function encodeWav16(chL, chR, sampleRate) {
    const n = chL.length;
    const bytes = 44 + n * 4;
    const buf = new ArrayBuffer(bytes);
    const view = new DataView(buf);
    const writeStr = (off, s) => {
      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    };
    const toI16 = (v) => {
      const c = v < -1 ? -1 : v > 1 ? 1 : v;
      return c < 0 ? Math.round(c * 32768) : Math.round(c * 32767);
    };
    writeStr(0, "RIFF");
    view.setUint32(4, bytes - 8, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 2, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, n * 4, true);
    let o = 44;
    for (let i = 0; i < n; i++) {
      view.setInt16(o, toI16(chL[i]), true);
      view.setInt16(o + 2, toI16(chR[i]), true);
      o += 4;
    }
    return buf;
  }
  function normalizeTermIds(termIds) {
    if (termIds == null) return ALL_IDS.slice();
    const arr = Array.isArray(termIds) ? termIds : [termIds];
    const ids = arr.map((t) => typeof t === "string" ? t : t && t.id).filter((x) => typeof x === "string" && x);
    return ids.length ? ids : ALL_IDS.slice();
  }
  function mergeProfile(base, override) {
    return {
      id: base.id,
      root: override.root != null ? override.root : base.root,
      mode: override.mode || base.mode,
      brightness: override.brightness != null ? override.brightness : base.brightness,
      pad: override.pad != null ? override.pad : base.pad,
      bell: override.bell != null ? override.bell : base.bell != null ? base.bell : 1,
      cuckoo: override.cuckoo != null ? override.cuckoo : base.cuckoo,
      cicada: override.cicada != null ? override.cicada : base.cicada,
      events: Object.assign({}, base.events, override.events || {}),
      amb: Object.assign({}, base.amb, override.amb || {})
    };
  }
  async function renderTimeline(termIds, opts = {}) {
    const ids = normalizeTermIds(termIds);
    const spt = clamp(Number(opts.secondsPerTerm) || 2.5, 0.6, 30);
    const intro = clamp(opts.intro == null ? 1.5 : Number(opts.intro), 0, 12);
    const tail = clamp(opts.tail == null ? 3 : Number(opts.tail), 0.8, 12);
    const sampleRate = clamp(Number(opts.sampleRate) || 48e3, 22050, 96e3);
    const override = opts.override || null;
    const n = ids.length;
    const total = intro + n * spt + tail;
    const OfflineCtx = typeof OfflineAudioContext !== "undefined" && OfflineAudioContext || typeof webkitOfflineAudioContext !== "undefined" && webkitOfflineAudioContext || null;
    if (!OfflineCtx) throw new Error("[audio] OfflineAudioContext is not available");
    const ctx = new OfflineCtx(2, Math.ceil(total * sampleRate), sampleRate);
    const graph = buildGraph(ctx, { raw: !!opts.rawMix });
    const amb = createAmbience(ctx, graph);
    const pad = createPad(ctx, graph);
    amb.start(0);
    pad.start(0);
    const profiles = ids.map((id) => {
      const base = PROFILES[id] || PROFILES.daxue;
      return override ? mergeProfile(base, override) : base;
    });
    const master = graph.master.gain;
    const fadeInT = clamp(0.55 + intro * 0.55, 0.6, 2.4);
    if (opts.noFade) {
      master.setValueAtTime(1, 0);
    } else {
      master.setValueAtTime(0, 0);
      master.linearRampToValueAtTime(1, fadeInT);
      const outStart = Math.max(fadeInT + 0.15, intro + n * spt - 0.2);
      master.setValueAtTime(1, outStart);
      master.linearRampToValueAtTime(0, total - 0.06);
    }
    applyProfileTo(amb, pad, profiles[0], 0.06, 0.95);
    for (let i = 0; i < n; i++) {
      const prof = profiles[i];
      const segStart = i === 0 ? 0 : intro + i * spt;
      const segEnd = i === 0 ? intro + spt : intro + (i + 1) * spt;
      const rng = mulberry32(hashStr(prof.id) * 2654435761 + i * 7919 + 17 >>> 0);
      const pools = makePools(prof);
      const st = makeState();
      const rates = eventRates(prof);
      const fire = (kind, t, extra) => fireEvent(ctx, graph, kind, t, prof, pools, st, rng, extra);
      const bellAmt = prof.bell == null ? 1 : prof.bell;
      if (i === 0) {
        if (bellAmt > 0) fire("bell", 0.56, { midi: pools.open, gain: 0.5 * bellAmt, pan: -0.1 });
      } else {
        const t = segStart;
        applyProfileTo(amb, pad, prof, t, 1.7);
        if (bellAmt > 0) fire("bell", t + 0.03, { midi: pools.bell, gain: 0.4 * bellAmt, pan: (rng() * 2 - 1) * 0.2 });
      }
      if (rates.pluck > 0.01) {
        let t = i === 0 ? 0.98 + rng() * 0.24 : segStart + 0.34 + rng() * 0.32;
        while (t < segEnd - 0.22) {
          fire("pluck", t);
          t += (0.68 + rng() * 0.72) / Math.max(0.18, rates.pluck);
        }
      }
      if (rates.chime > 0.01) {
        let t = i === 0 ? 1.95 + rng() * 0.45 : segStart + 0.9 + rng() * 1.2;
        while (t < segEnd - 0.28) {
          fire("chime", t);
          t += (0.7 + rng() * 0.7) / Math.max(0.06, rates.chime);
        }
      }
      if (rates.drum > 0.01) {
        let t = i === 0 ? 1.4 + rng() * 0.5 : segStart + 0.55 + rng() * 1.5;
        while (t < segEnd - 0.2) {
          fire("drum", t);
          t += (0.7 + rng() * 0.7) / Math.max(0.04, rates.drum);
        }
      }
      if (rates.wood > 0.01) {
        let t = i === 0 ? 2.25 + rng() * 0.45 : segStart + 0.75 + rng() * 1.7;
        while (t < segEnd - 0.16) {
          fire("wood", t);
          t += (0.7 + rng() * 0.7) / Math.max(0.04, rates.wood);
        }
      }
      const ambKinds = [
        ["drip", rates.drip, 0.15, 0.5, 0.05],
        ["bird", rates.bird, 0.2, 0.9, 0.04],
        ["cricket", rates.cricket, 0.12, 0.65, 0.03],
        ["crackle", rates.crackle, 0.12, 0.55, 0.02]
      ];
      for (const [kind, rate, a, b, jitter] of ambKinds) {
        if (!(rate > 0.01)) continue;
        let tt = segStart + a + rng() * b;
        while (tt < segEnd - jitter) {
          fire(kind, tt);
          tt += (0.62 + rng() * 0.8) / rate;
        }
      }
      if (prof.amb.thunder > 0.35) {
        const tt = (i === 0 ? 0.9 : segStart + 0.22) + rng() * 0.28;
        if (tt < total - 1.4) fire("thunder", tt);
      }
    }
    const rendered = await ctx.startRendering();
    const L = rendered.getChannelData(0);
    const R = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : L;
    const wav = encodeWav16(L, R, rendered.sampleRate);
    try {
      amb.dispose();
      pad.dispose();
      graph.dispose();
    } catch (e) {
    }
    return wav;
  }
  var REALTIME_KINDS = ["pluck", "chime", "drum", "wood", "drip", "bird", "cricket", "crackle", "thunder"];
  function createSoundscape() {
    let ctx = null;
    let graph = null;
    let amb = null;
    let pad = null;
    let started = false;
    let running = false;
    let disposed = false;
    let hadCtx = false;
    let muted = false;
    let hidden = typeof document !== "undefined" && document.visibilityState === "hidden";
    let currentProfile = PROFILES[ALL_IDS[0]];
    let currentPools = makePools(currentProfile);
    let currentRates = eventRates(currentProfile);
    let state = makeState();
    let next = {};
    let lastBellAt = -1e9;
    let rng = mulberry32((Date.now() & 65535 ^ 23063) >>> 0);
    const stats = { events: 0, lastError: null };
    const timers = { tick: null, suspend: null, stopWait: null };
    function makeNextTimes(now) {
      return {
        pluck: now + 1.15,
        chime: now + 2.3,
        drum: now + 2.9,
        wood: now + 3.5,
        drip: now + 1.7,
        bird: now + 1.9,
        cricket: now + 1.6,
        crackle: now + 1.8,
        thunder: now + 4.6 + rng() * 3.2
      };
    }
    function fadeMaster(target, dur) {
      if (!graph || !ctx) return;
      try {
        const t = ctx.currentTime;
        const g = graph.master.gain;
        g.setTargetAtTime(target, t, Math.max(0.015, dur / 3.6));
      } catch (e) {
      }
    }
    function ensureGraph() {
      if (graph || disposed) return;
      const AC = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext) || (typeof AudioContext !== "undefined" ? AudioContext : null);
      if (!AC) {
        stats.lastError = "AudioContext unavailable";
        return;
      }
      ctx = new AC({ latencyHint: "interactive" });
      hadCtx = true;
      graph = buildGraph(ctx);
      amb = createAmbience(ctx, graph);
      pad = createPad(ctx, graph);
      const t0 = ctx.currentTime;
      amb.start(t0);
      pad.start(t0);
      graph.master.gain.value = 0;
      currentPools = makePools(currentProfile);
      currentRates = eventRates(currentProfile);
      state = makeState();
    }
    function fireRT(kind, when, extra) {
      if (!ctx || !graph) return;
      try {
        fireEvent(ctx, graph, kind, when, currentProfile, currentPools, state, rng, extra || {});
        stats.events++;
      } catch (e) {
        stats.lastError = String(e && e.message || e);
      }
    }
    function tick() {
      if (!running || hidden || disposed || !ctx || !graph) return;
      if (ctx.state !== "running") return;
      const now = ctx.currentTime;
      const horizon = now + 0.9;
      const rates = currentRates;
      for (const kind of REALTIME_KINDS) {
        let t = next[kind];
        if (!(t > now - 0.6)) t = now + 0.06;
        let guard = 0;
        while (t <= horizon && guard++ < 8) {
          const rate = rates[kind] || 0;
          if (rate <= 1e-3) {
            t = now + 0.7;
            break;
          }
          if (t < now + 0.035) t = now + 0.035;
          fireRT(kind, t);
          t += (0.68 + rng() * 0.72) / rate;
        }
        next[kind] = t;
      }
    }
    function startScheduler() {
      if (timers.tick) return;
      next = makeNextTimes(ctx ? ctx.currentTime : 0);
      timers.tick = setInterval(tick, 140);
      tick();
    }
    function stopScheduler() {
      if (timers.tick) {
        clearInterval(timers.tick);
        timers.tick = null;
      }
    }
    function onVisibility() {
      hidden = typeof document !== "undefined" && document.visibilityState === "hidden";
      if (!graph || !ctx || !started || disposed) return;
      if (timers.suspend) {
        clearTimeout(timers.suspend);
        timers.suspend = null;
      }
      if (hidden) {
        stopScheduler();
        running = false;
        fadeMaster(0, 0.2);
        timers.suspend = setTimeout(() => {
          timers.suspend = null;
          if (hidden && started && !disposed && ctx && ctx.state === "running") {
            try {
              const p = ctx.suspend();
              if (p && p.catch) p.catch(() => {
              });
            } catch (e) {
            }
          }
        }, 440);
      } else {
        try {
          const p = ctx.state === "suspended" ? ctx.resume() : null;
          if (p && p.catch) p.catch(() => {
          });
        } catch (e) {
        }
        if (!running) {
          running = true;
          applyProfileTo(amb, pad, currentProfile, ctx.currentTime + 0.02, 1.6);
          startScheduler();
          fadeMaster(muted ? 0 : 1, 0.55);
        }
      }
    }
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibility);
    }
    async function start() {
      if (disposed) throw new Error("[audio] soundscape disposed");
      started = true;
      try {
        if (!graph) ensureGraph();
        if (!ctx || !graph) throw new Error(stats.lastError || "[audio] AudioContext unavailable");
        let res = null;
        if (ctx.state === "suspended") {
          res = ctx.resume();
        }
        if (hidden) {
          if (res) await res;
          return true;
        }
        const now = ctx.currentTime;
        if (!running) {
          running = true;
          applyProfileTo(amb, pad, currentProfile, now + 0.02, 1.8);
          startScheduler();
          fadeMaster(muted ? 0 : 1, 0.9);
          if (now - lastBellAt > 2.5) {
            fireRT("bell", now + 0.62, { midi: currentPools.open, gain: 0.5, pan: -0.1 });
            lastBellAt = now;
          }
          next.pluck = Math.min(next.pluck, now + 1.15);
        } else {
          fadeMaster(muted ? 0 : 1, 0.5);
          startScheduler();
        }
        if (res) await res;
        return true;
      } catch (e) {
        started = false;
        running = false;
        stopScheduler();
        stats.lastError = String(e && e.message || e);
        throw e instanceof Error ? e : new Error(String(e));
      }
    }
    async function stop() {
      started = false;
      running = false;
      stopScheduler();
      if (timers.suspend) {
        clearTimeout(timers.suspend);
        timers.suspend = null;
      }
      if (graph && ctx) {
        fadeMaster(0, 0.55);
        timers.suspend = setTimeout(() => {
          timers.suspend = null;
          if (!started && !hidden && ctx && ctx.state === "running") {
            try {
              const p = ctx.suspend();
              if (p && p.catch) p.catch(() => {
              });
            } catch (e) {
            }
          }
        }, 950);
        await new Promise((resolve) => {
          timers.stopWait = setTimeout(() => {
            timers.stopWait = null;
            resolve();
          }, 700);
        });
      }
    }
    async function setTerm(term, options = {}) {
      if (disposed) return;
      const id = typeof term === "string" ? term : term && term.id;
      const profile = PROFILES[id] || PROFILES.daxue;
      currentProfile = profile;
      currentPools = makePools(profile);
      currentRates = eventRates(profile);
      if (!graph || !ctx || !started || hidden) return;
      const now = ctx.currentTime;
      const instant = !!options.instant;
      const fade = instant ? 0.08 : 2.4;
      try {
        applyProfileTo(amb, pad, currentProfile, now + 0.02, fade);
      } catch (e) {
        stats.lastError = String(e && e.message || e);
      }
      state.pluckIdx = null;
      state.chimeIdx = null;
      if (!instant) {
        if (now - lastBellAt > 0.42) {
          fireRT("bell", now + 0.04, { midi: currentPools.bell, gain: 0.4, pan: (rng() * 2 - 1) * 0.2 });
          lastBellAt = now;
        }
        next.pluck = now + 0.55 + rng() * 0.35;
        next.chime = Math.max(next.chime || 0, now + 2);
        next.drum = Math.max(next.drum || 0, now + 1.8);
        next.wood = Math.max(next.wood || 0, now + 1.5);
      } else {
        next.pluck = now + 0.28;
      }
      for (const k of ["drip", "bird", "cricket", "crackle", "thunder"]) {
        if (!(next[k] > now + 0.3)) next[k] = now + 0.3 + rng() * 0.6;
      }
      if (currentProfile.amb.thunder > 0.35) next.thunder = now + 2.4 + rng() * 4;
    }
    async function tap(kind) {
      if (disposed || !ctx || !graph || !started || hidden || muted) return;
      if (ctx.state !== "running" || !running) return;
      const now = ctx.currentTime + 0.012;
      try {
        if (kind === "water") {
          fireEvent(ctx, graph, "drip", now, currentProfile, currentPools, state, rng, { gain: 1, pan: (rng() * 2 - 1) * 0.3, variant: Math.floor(rng() * 3), big: true });
          stats.events++;
          setTimeout(() => {
            if (disposed || !started || hidden || muted || !ctx || ctx.state !== "running") return;
            try {
              fireEvent(ctx, graph, "drip", ctx.currentTime + 0.02, currentProfile, currentPools, state, rng, { gain: 0.42, pan: (rng() * 2 - 1) * 0.4, variant: Math.floor(rng() * 6), big: false });
              stats.events++;
            } catch (e) {
            }
          }, 170);
        } else if (kind === "tree") {
          fireEvent(ctx, graph, "wood", now, currentProfile, currentPools, state, rng, { gain: 1.35, pan: -0.1, variant: 0 });
          triggerRustle(ctx, graph, now + 0.01, { gain: 1, pan: (rng() * 2 - 1) * 0.25, variant: Math.floor(rng() * 3) });
          const chimeMidi = currentPools.chime[clamp(4 + Math.floor(rng() * 4), 0, currentPools.chime.length - 1)];
          triggerChime(ctx, graph, now + 0.08, chimeMidi, { gain: 0.72, pan: (rng() * 2 - 1) * 0.3, kind: "chime" });
          stats.events += 2;
        } else {
          triggerTick(ctx, graph, now, { gain: 1, pan: (rng() * 2 - 1) * 0.2, variant: Math.floor(rng() * 3) });
          stats.events++;
        }
      } catch (e) {
        stats.lastError = String(e && e.message || e);
      }
    }
    function setMuted(m) {
      muted = !!m;
      if (graph && ctx) {
        const target = muted || !started || hidden || disposed ? 0 : 1;
        fadeMaster(target, muted ? 0.3 : 0.45);
      }
      return muted;
    }
    function isMuted() {
      return muted;
    }
    function getState() {
      return {
        started,
        running,
        muted,
        hidden,
        disposed,
        term: currentProfile.id,
        ctxState: ctx ? ctx.state : disposed && hadCtx ? "closed" : "none",
        currentTime: ctx ? ctx.currentTime : 0,
        events: stats.events,
        lastError: stats.lastError,
        cacheSize: graph ? graph.cache.size : 0,
        timers: { tick: !!timers.tick, suspend: !!timers.suspend }
      };
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      started = false;
      running = false;
      stopScheduler();
      if (timers.suspend) {
        clearTimeout(timers.suspend);
        timers.suspend = null;
      }
      if (timers.stopWait) {
        clearTimeout(timers.stopWait);
        timers.stopWait = null;
      }
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibility);
      try {
        if (amb) amb.dispose();
      } catch (e) {
      }
      try {
        if (pad) pad.dispose();
      } catch (e) {
      }
      try {
        if (graph) graph.dispose();
      } catch (e) {
      }
      try {
        if (ctx && ctx.state !== "closed") {
          const p = ctx.close();
          if (p && p.catch) p.catch(() => {
          });
        }
      } catch (e) {
      }
      amb = null;
      pad = null;
      graph = null;
      ctx = null;
    }
    return {
      start,
      stop,
      setTerm,
      tap,
      setMuted,
      isMuted,
      getState,
      dispose,
      renderTimeline: (ids, opts) => renderTimeline(ids, opts)
    };
  }
  var __audioInternals = {
    PROFILES,
    MODES,
    ALL_IDS,
    LEVELS,
    PAD_GAIN,
    AMB_GAIN,
    MAKEUP_GAIN,
    eventRates,
    makePools,
    synthPluck,
    synthChime,
    synthWood,
    synthDrum,
    synthDrip,
    synthBird,
    synthCricket,
    synthCrackle,
    synthRustle,
    synthThunder,
    synthTick,
    makeNoisePair,
    makeReverbIR,
    makeLimiterCurve,
    encodeWav16,
    fireEvent
  };

  // tools/audio-lab.src.js
  var $ = (id) => typeof document !== "undefined" ? document.getElementById(id) : null;
  var logEl = () => $("log");
  function log(...args) {
    const el = logEl();
    if (el) el.textContent = args.join(" ") + "\n" + el.textContent;
  }
  function toBase64(buf) {
    const u8 = new Uint8Array(buf);
    const chunk = 32768;
    let s = "";
    for (let i = 0; i < u8.length; i += chunk) {
      s += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
    }
    return btoa(s);
  }
  function downloadWav(name, buf) {
    try {
      const blob = new Blob([buf], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.textContent = "\u2193 " + name;
      a.className = "dl";
      const box = $("downloads");
      if (box) {
        box.prepend(a);
        box.prepend(document.createTextNode(" "));
      }
      setTimeout(() => URL.revokeObjectURL(url), 12e4);
    } catch (e) {
    }
  }
  var live = null;
  var lab = {
    ready: true,
    TERMS: TERMS.map((t) => ({ id: t.id, name: t.name, season: t.season })),
    ids: TERMS.map((t) => t.id),
    profiles: __audioInternals.PROFILES,
    LEVELS: __audioInternals.LEVELS,
    internals: __audioInternals,
    async render(termIds, opts) {
      const t0 = performance.now();
      const wav = await createSoundscape().renderTimeline(termIds, opts || {});
      const ms = Math.round(performance.now() - t0);
      return { ms, bytes: wav.byteLength, base64: toBase64(wav) };
    },
    liveCreate() {
      if (live) {
        try {
          live.dispose();
        } catch (e) {
        }
      }
      live = createSoundscape();
      return true;
    },
    liveState() {
      return live ? live.getState() : null;
    },
    async liveStart() {
      return live.start();
    },
    async liveStop() {
      return live.stop();
    },
    async liveSetTerm(id, opts) {
      return live.setTerm(id, opts || {});
    },
    async liveTap(kind) {
      return live.tap(kind);
    },
    liveSetMuted(m) {
      return live.setMuted(m);
    },
    liveIsMuted() {
      return live.isMuted();
    },
    liveDispose() {
      return live.dispose();
    },
    async liveRender(ids, opts) {
      return live.renderTimeline(ids, opts || {});
    }
  };
  if (typeof window !== "undefined") window.__lab = lab;
  if (typeof document !== "undefined" && document.readyState !== "loading") initUI();
  else if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", initUI);
  function initUI() {
    const status = $("status");
    const setStatus = (s) => {
      if (status) status.textContent = s;
    };
    const bind = (id, fn) => {
      const el = $(id);
      if (el) el.addEventListener("click", () => {
        Promise.resolve(fn()).catch((e) => {
          log("ERR", e && e.message);
          setStatus("\u9519\u8BEF: " + (e && e.message));
        });
      });
    };
    const termSel = $("term");
    if (termSel && !termSel.options.length) {
      for (const t of TERMS) {
        const o = document.createElement("option");
        o.value = t.id;
        o.textContent = `${t.name} ${t.id}`;
        termSel.appendChild(o);
      }
      termSel.value = "daxue";
    }
    let liveOn = false;
    async function ensureLive() {
      if (!live) live = createSoundscape();
      return live;
    }
    bind("btn-live-start", async () => {
      const a = await ensureLive();
      await a.start();
      liveOn = true;
      setStatus("\u542C\u5C71\u4E2D: " + a.getState().ctxState);
      log("start ok", JSON.stringify(a.getState()));
    });
    bind("btn-live-stop", async () => {
      if (live) await live.stop();
      liveOn = false;
      setStatus("\u5DF2\u505C");
      log("stop", JSON.stringify(live && live.getState()));
    });
    bind("btn-live-term", async () => {
      if (!live) return;
      const id = termSel ? termSel.value : "daxue";
      await live.setTerm(id);
      setStatus("\u6362\u5019: " + id);
      log("setTerm", id);
    });
    bind("btn-live-instant", async () => {
      if (!live) return;
      const id = termSel ? termSel.value : "daxue";
      await live.setTerm(id, { instant: true });
      log("setTerm instant", id);
    });
    bind("btn-tap-water", async () => {
      if (live) await live.tap("water");
      log("tap water");
    });
    bind("btn-tap-tree", async () => {
      if (live) await live.tap("tree");
      log("tap tree");
    });
    bind("btn-tap-other", async () => {
      if (live) await live.tap("other");
      log("tap other");
    });
    bind("btn-mute", async () => {
      if (!live) return;
      const m = live.setMuted(!live.isMuted());
      setStatus(m ? "\u9759\u97F3" : "\u6709\u58F0");
      log("muted", m, "isMuted=", live.isMuted());
    });
    bind("btn-live-dispose", async () => {
      if (live) live.dispose();
      live = null;
      liveOn = false;
      setStatus("\u5DF2\u9500\u6BC1");
      log("dispose");
    });
    bind("btn-render-demo", async () => {
      setStatus("\u79BB\u7EBF\u6E32\u67D3 24 \u5019\u4E2D\u2026");
      const ids = TERMS.map((t) => t.id);
      const r = await lab.render(ids, { secondsPerTerm: 2.2, intro: 1.5, tail: 3 });
      const buf = Uint8Array.from(atob(r.base64), (c) => c.charCodeAt(0)).buffer;
      downloadWav("sanshui-demo.wav", buf);
      setStatus(`\u5B8C\u6210 ${(r.bytes / 1048576).toFixed(1)} MB / ${r.ms} ms`);
      log("render demo", r.ms, "ms", r.bytes, "bytes");
    });
    setStatus("\u5C31\u7EEA \xB7 \u70B9\u51FB\u300C\u5F00\u59CB\u542C\u5C71\u300D\u9700\u8981\u7528\u6237\u624B\u52BF");
  }
})();
