import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Countdown from "../UI/Countdown";
import Skeleton from "../UI/Skeleton";

const ITEMS_PER_PAGE = 8;

const ExploreItems = () => {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchItems = async () => {
      setLoading(true);
      setError("");

      try {
        const endpoint = filter
          ? `https://us-central1-nft-cloud-functions.cloudfunctions.net/explore?filter=${filter}`
          : "https://us-central1-nft-cloud-functions.cloudfunctions.net/explore";
        const response = await fetch(endpoint, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();
        const isValidItemList =
          Array.isArray(data) &&
          data.every(
            (item) =>
              item &&
              typeof item.id === "number" &&
              typeof item.nftId === "number" &&
              typeof item.authorId === "number" &&
              typeof item.title === "string" &&
              typeof item.authorImage === "string" &&
              typeof item.nftImage === "string" &&
              typeof item.price === "number" &&
              typeof item.likes === "number"
          );

        if (!isValidItemList) {
          throw new Error("The Explore API returned an invalid response");
        }

        if (isMounted) {
          setItems(data);
          setVisibleCount(ITEMS_PER_PAGE);
        }
      } catch (fetchError) {
        if (isMounted && fetchError.name !== "AbortError") {
          setItems([]);
          setError("Unable to load explore items.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchItems();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [filter]);

  return (
    <>
      <div className="explore-filter col-lg-12">
        <select
          id="filter-items"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Sort explore items"
        >
          <option value="">Default</option>
          <option value="price_low_to_high">Price, Low to High</option>
          <option value="price_high_to_low">Price, High to Low</option>
          <option value="likes_high_to_low">Most liked</option>
        </select>
      </div>
      {loading && (
        <div
          className="row explore-skeleton-grid"
          role="status"
          aria-label="Loading explore items"
        >
          <span className="sr-only">Loading explore items...</span>
          {new Array(ITEMS_PER_PAGE).fill(0).map((_, index) => (
            <div
              className="explore-item col-lg-3 col-md-6 col-sm-6 col-xs-12"
              key={`explore-skeleton-${index}`}
              aria-hidden="true"
            >
              <div className="nft__item explore-skeleton-card">
                <div className="author_list_pp">
                  <Skeleton
                    width="50px"
                    height="50px"
                    borderRadius="50%"
                  />
                </div>
                <div className="explore-countdown-skeleton">
                  <Skeleton
                    width="105px"
                    height="24px"
                    borderRadius="20px"
                  />
                </div>
                <div className="nft__item_wrap">
                  <Skeleton width="100%" height="100%" borderRadius="8px" />
                </div>
                <div className="nft__item_info">
                  <Skeleton
                    width="70%"
                    height="19px"
                    borderRadius="4px"
                  />
                  <Skeleton
                    width="40%"
                    height="16px"
                    borderRadius="4px"
                  />
                  <div className="explore-like-skeleton">
                    <Skeleton
                      width="36px"
                      height="16px"
                      borderRadius="4px"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {error && (
        <div className="col-lg-12 text-center" role="alert">
          <p>{error}</p>
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="col-lg-12 text-center">
          <p>No explore items available.</p>
        </div>
      )}
      {!loading &&
        !error &&
        items.slice(0, visibleCount).map((item) => (
          <div
            key={item.id}
            className="explore-item col-lg-3 col-md-6 col-sm-6 col-xs-12"
          >
            <div className="nft__item">
              <div className="author_list_pp">
                <Link
                  to={`/author/${item.authorId}`}
                  data-bs-toggle="tooltip"
                  data-bs-placement="top"
                >
                  <img
                    className="lazy"
                    src={item.authorImage}
                    alt={`${item.title} author`}
                  />
                  <i className="fa fa-check"></i>
                </Link>
              </div>
              <Countdown expiryDate={item.expiryDate} />

              <div className="nft__item_wrap">
                <div className="nft__item_extra">
                  <div className="nft__item_buttons">
                    <button type="button">Buy Now</button>
                    <div className="nft__item_share">
                      <h4>Share</h4>
                      <a
                        href="https://www.facebook.com/"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <i className="fa fa-facebook fa-lg"></i>
                      </a>
                      <a
                        href="https://twitter.com/"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <i className="fa fa-twitter fa-lg"></i>
                      </a>
                      <a href="mailto:">
                        <i className="fa fa-envelope fa-lg"></i>
                      </a>
                    </div>
                  </div>
                </div>
                <Link to={`/item-details/${item.nftId}`}>
                  <img
                    src={item.nftImage}
                    className="lazy nft__item_preview"
                    alt={item.title}
                  />
                </Link>
              </div>
              <div className="nft__item_info">
                <Link to={`/item-details/${item.nftId}`}>
                  <h4>{item.title}</h4>
                </Link>
                <div className="nft__item_price">{item.price} ETH</div>
                <div className="nft__item_like">
                  <i className="fa fa-heart"></i>
                  <span>{item.likes}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      {!loading && !error && visibleCount < items.length && (
        <div className="col-md-12 text-center explore-load-more">
          <button
            type="button"
            id="loadmore"
            className="btn-main lead explore-load-more-button"
            onClick={() =>
              setVisibleCount((currentCount) =>
                Math.min(currentCount + ITEMS_PER_PAGE, items.length)
              )
            }
          >
            Load more
          </button>
        </div>
      )}
    </>
  );
};

export default ExploreItems;
