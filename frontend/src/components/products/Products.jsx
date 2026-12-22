import React from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { Link } from "react-router-dom";
import ProductPrice from "./ProductPrice";
const Products = ({ title, products }) => {
        const responsive = {
                superLargeDesktop: {
                        breakpoint: { max: 4000, min: 3000 },
                        items: 1,
                },
                desktop: {
                        breakpoint: { max: 3000, min: 1024 },
                        items: 1,
                },
                tablet: {
                        breakpoint: { max: 1024, min: 464 },
                        items: 1,
                },
                mobile: {
                        breakpoint: { max: 464, min: 0 },
                        items: 1,
                },
        };

        const ButtonGroup = ({ next, previous }) => {
                return (
                        <div className="absolute top-0 left-0 w-full flex  items-center px-2 gap-5">
                                <div className="text-xl font-bold text-slate-600">{title}</div>
                                <div className="flex gap-3 text-slate-600">
                                        <button onClick={previous} className="p-1 bg-slate-300 rounded">
                                                <IoIosArrowBack />
                                        </button>
                                        <button onClick={next} className="p-1 bg-slate-300 rounded">
                                                <IoIosArrowForward />
                                        </button>
                                </div>
                        </div>
                );
        };
        return (
                <div className="w-full flex flex-col relative">
                        <Carousel
                                autoPlay={false}
                                infinite={false}
                                arrows={false}
                                showDots={false}
                                responsive={responsive}
                                transitionDuration={500}
                                renderButtonGroupOutside={true}
                                customButtonGroup={<ButtonGroup />}
                                containerClass="pt-14"
                        >
                                {products?.map((pro, idx) => {
                                        return (
                                                <div key={idx} className="flex flex-col justify-start gap-2">
                                                        {pro.map((item, idx) => {
                                                                return (
                                                                        <Link
                                                                                key={idx}
                                                                                to={`/product/details/${item?.slug}`}
                                                                                className="flex justify-start items-start gap-1 rounded-md p-1 -m-1 transition-colors hover:bg-slate-50"
                                                                        >
                                                                                <div className="relative shrink-0">
                                                                                        {Number(item?.discount) > 0 && (
                                                                                                <span className="absolute -left-1 -top-1 z-[1] flex h-7 min-w-[28px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                                                                                        -{item?.discount}%
                                                                                                </span>
                                                                                        )}
                                                                                        <img
                                                                                                src={item?.images[0]}
                                                                                                alt=""
                                                                                                className="h-[110px] w-[110px] object-cover"
                                                                                        />
                                                                                </div>
                                                                                <div className="flex min-w-0 flex-1 flex-col gap-1 px-2 text-slate-700">
                                                                                        <h2 className="line-clamp-2 text-sm font-semibold leading-snug">
                                                                                                {item?.name}
                                                                                        </h2>
                                                                                        <ProductPrice product={item} size="sm" />
                                                                                </div>
                                                                        </Link>
                                                                );
                                                        })}
                                                </div>
                                        );
                                })}
                        </Carousel>
                </div>
        );
};

export default Products;
