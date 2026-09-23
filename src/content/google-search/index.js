import $ from 'jquery';
import './style.less';

let prevClickId = null;
let prevClickItem = null;

function render(list) {
  const $div = $("<div>", {
    id: "search-list",
    class: "fixed-box"
  });

  const $header = $("<div>", { class: "header-box" });
  const $title = $("<div>", { 
    class: "title",
    text: `搜索尺寸（${list.length}）`
  });

  const $extBtns = $("<div>", { class: "ext-btns" });

  const $topImg = $("<img>", {
    class: "icon top",
    src: chrome.runtime.getURL("images/web/top.svg"),
    title: "返回顶部",
    click: function() {
      $('html, body').animate({ scrollTop: 0 }, 300);
    }
  });

  const $unfoldImg = $("<img>", {
    class: "icon unfold",
    src: chrome.runtime.getURL("images/web/unfold.svg"),
    title: "折叠"
  });

  let isFold = false;
  $unfoldImg.on("click", function() {
    isFold = !isFold;
    const $body = $div.find('.body-box');
    if (isFold) {
      $(this).attr("title", "展开")
             .removeClass("unfold")
             .addClass("fold");
      $body.addClass("fold");
      $div.css("width", "min-content");
    } else {
      $(this).attr("title", "折叠")
             .removeClass("fold")
             .addClass("unfold");
      $body.removeClass("fold");
      $div.css("width", "");
    }
  });

  $extBtns.append($topImg, $unfoldImg);
  $header.append($title, $extBtns);

  const $body = $("<div>", { class: "body-box normal-scrollbar" });

  $div.append($header, $body);

  list.forEach(itemData => {
    const { w, h, text, id } = itemData;
    const $item = $("<div>", {
      class: "item",
      text: text,
      click: function() {
        if (prevClickId) {
          $(`#${prevClickId}`).removeClass("mark-size");
        }
        if (prevClickItem) {
          $(prevClickItem).css("border-color", "");
        }
        
        prevClickId = id;
        prevClickItem = this;
        
        $(`#${id}`).addClass("mark-size");
        $(this).css("border-color", "red");

        window.location.hash = id;
        
        // Calculate offset to scroll slightly above the element (header height approx 116px)
        const targetOffset = $(`#${id}`).offset().top - 116;
        $('html, body').animate({ scrollTop: targetOffset }, 300);
      }
    });
    $body.append($item);
  });

  $("body").append($div);
}

// 页面就绪
$(document).ready(function () {
  setTimeout(() => {
    let activeTarget = $(
      "div[role='listitem'] > a > div[selected] span:contains('完全匹配')"
    );
    if (activeTarget.length > 0) {
      // console.log("当前在「完全匹配的结果」");
      const list = [];
      const regex = /\b[\d,]{2,7}x[\d,]{2,7}\b/;

      $("div.wyccme span.cyspcb > span").each(function () {
        const text = $(this).text().trim();
        if (regex.test(text)) {
          const [w = 0, h = 0] = text
            .replaceAll(",", "")
            .split("x")
            .map((i) => parseFloat(i));

          const id = Number(Math.random().toString().substring(2)).toString(32);
          $(this).attr("id", id);

          list.push({ w, h, text, id });
        }
      });

      list.sort((a, b) => b.w * b.h - a.w * a.h);
      render(list);
    }
  }, 500);
});
