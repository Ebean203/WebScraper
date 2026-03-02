export const config = {
    url: "https://www.amazon.com/s?k=Headphones",
    browser: true,
    cache: "file",
};

export default function ({ doc, url }) {
    return {
        listings: doc.find('[data-component-type="s-search-result"]').map(function (card) {
            var asin  = card.attr("data-asin") || "";
            var title = (card.find("h2 span").text() || "").replace(/\s+/g, " ").trim();
            var avg_rating = (card.find("span.a-icon-alt").text() || "").replace(/\s+/g, " ").trim();
            var pw = (card.find("span.a-price-whole").text() || "").replace(/\s+/g, "").trim();
            var pf = (card.find("span.a-price-fraction").text() || "").trim();
            var price = pw ? ("$" + pw + pf) : "";
            var rc = (card.find("a.s-underline-link-text span.a-size-base").text() || "").replace(/\s+/g, " ").trim();
            return { asin: asin, title: title, avg_rating: avg_rating, price: price, review_count: rc };
        }),
    };
}
