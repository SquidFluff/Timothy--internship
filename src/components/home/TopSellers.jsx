import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Skeleton from "../UI/Skeleton";

const TopSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchSellers = async () => {
      try {
        const response = await fetch(
          "https://us-central1-nft-cloud-functions.cloudfunctions.net/topSellers",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();
        const isValidSellerList =
          Array.isArray(data) &&
          data.every(
            (seller) =>
              seller &&
              typeof seller.id === "number" &&
              typeof seller.authorName === "string" &&
              typeof seller.authorImage === "string" &&
              typeof seller.authorId === "number" &&
              typeof seller.price === "number"
          );

        if (!isValidSellerList) {
          throw new Error("The Top Sellers API returned an invalid response");
        }

        if (isMounted) {
          setSellers(data);
          setError("");
        }
      } catch (fetchError) {
        if (isMounted && fetchError.name !== "AbortError") {
          setError("Unable to load top sellers.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSellers();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  return (
    <section id="section-popular" className="pb-5">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="text-center">
              <h2>Top Sellers</h2>
              <div className="small-border bg-color-2"></div>
            </div>
          </div>
          <div className="col-md-12">
            {loading && (
              <ol
                className="author_list top-sellers-skeleton"
                role="status"
                aria-label="Loading top sellers"
              >
                {new Array(12).fill(0).map((_, index) => (
                  <li key={`seller-skeleton-${index}`} aria-hidden="true">
                    <div className="author_list_pp">
                      <Skeleton
                        width="50px"
                        height="50px"
                        borderRadius="50%"
                      />
                    </div>
                    <div className="author_list_info">
                      <Skeleton
                        width="70%"
                        height="18px"
                        borderRadius="4px"
                      />
                      <Skeleton
                        width="45%"
                        height="14px"
                        borderRadius="4px"
                      />
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {error && (
              <div className="text-center" role="alert">
                <p>{error}</p>
              </div>
            )}
            {!loading && !error && sellers.length === 0 && (
              <div className="text-center">
                <p>No top sellers available.</p>
              </div>
            )}
            {!loading && !error && sellers.length > 0 && (
              <ol className="author_list">
                {sellers.map((seller) => (
                  <li key={seller.id}>
                    <div className="author_list_pp">
                      <Link to={`/author/${seller.authorId}`}>
                        <img
                          className="lazy pp-author"
                          src={seller.authorImage}
                          alt={seller.authorName}
                        />
                        <i className="fa fa-check"></i>
                      </Link>
                    </div>
                    <div className="author_list_info">
                      <Link to={`/author/${seller.authorId}`}>
                        {seller.authorName}
                      </Link>
                      <span>{seller.price} ETH</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TopSellers;
