export const config = {
    url: "https://www.amazon.com/s?k=Headphones",
    browser: true,
    cache: "file",
};

export default function ({ doc, url }) {
    return {
        listings: doc.find('[data-component-type="s-search-result"]').map(function (card) {
            var asin  = card.attr("data-asin") || "";
            var title = card.find("h2 span").text() || "";
            var rating = card.find("span.a-icon-alt").text() || "";
            return { asin: asin, title: title, avg_rating: rating };
        }),
    };
}
