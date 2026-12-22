import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { IoMdCloseCircle, IoMdImages } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { PropagateLoader } from "react-spinners";
import { get_category } from "../../store/Reducers/categoryReducer";
import { add_product, messageClear } from "../../store/Reducers/productReducer";
import { overrideStyle } from "../../utils/utils";

const IMAGE_ACCEPT = "image/*";

const isImageFile = (file) => Boolean(file?.type?.startsWith("image/"));

const AddProduct = () => {
        const dispatch = useDispatch();
        useEffect(() => {
                dispatch(get_category({ page: "", searchValue: "", perPage: "" }));
        }, [dispatch]);
        const { categories } = useSelector((state) => state.category);
        const { loader, successMessage, errorMessage } = useSelector((state) => state.product);

        const [cateShow, setCateShow] = useState(false);
        const [allCategory, setAllCategory] = useState([]);
        const [searchValue, setSearchValue] = useState("");
        const [category, setCategory] = useState("");
        const [images, setImages] = useState([]);
        const [imageShow, setImageShow] = useState([]);

        const [state, setState] = useState({
                name: "",
                description: "",
                discount: "",
                price: "",
                brand: "",
                stock: "",
        });

        useEffect(() => {
                setAllCategory(categories);
        }, [categories]);

        const inputHandle = (e) => {
                setState({ ...state, [e.target.name]: e.target.value });
        };

        const imageHandle = (e) => {
                const files = e.target.files;
                if (!files?.length) return;

                const nextFiles = [];
                const nextUrls = [];

                for (let i = 0; i < files.length; i++) {
                        const f = files[i];
                        if (!isImageFile(f)) {
                                toast.error(`"${f.name}" không phải file ảnh`);
                                continue;
                        }
                        nextFiles.push(f);
                        nextUrls.push({ url: URL.createObjectURL(f) });
                }

                if (nextFiles.length > 0) {
                        setImages([...images, ...nextFiles]);
                        setImageShow([...imageShow, ...nextUrls]);
                }
                e.target.value = "";
        };

        const changeImage = (file, idx) => {
                if (!file) return;
                if (!isImageFile(file)) {
                        toast.error(`"${file.name}" không phải file ảnh`);
                        return;
                }
                const newImageShow = [...imageShow];
                const newImages = [...images];
                newImageShow[idx] = { url: URL.createObjectURL(file) };
                newImages[idx] = file;
                setImageShow(newImageShow);
                setImages(newImages);
        };

        const removeImage = (idx) => {
                const newImageShow = [...imageShow];
                const newImages = [...images];
                newImageShow.splice(idx, 1);
                newImages.splice(idx, 1);
                setImageShow(newImageShow);
        };
        const categorySearch = (e) => {
                const value = e.target.value;
                setSearchValue(value);

                if (value.length > 0) {
                        setTimeout(() => {
                                const filteredCategory = categories.filter((cate) =>
                                        cate.name.toLowerCase().includes(value.toLowerCase())
                                );
                                setAllCategory(filteredCategory);
                        }, 500);
                }
        };

        const AddProduct = (e) => {
                e.preventDefault();
                const formData = new FormData();
                formData.append("name", state.name);
                formData.append("brand", state.brand);
                formData.append("category", category);
                formData.append("stock", state.stock);
                formData.append("price", state.price);
                formData.append("discount", state.discount);
                formData.append("description", state.description);
                formData.append("shopName", "Easy Shop");
                for (let i = 0; i < images.length; i++) {
                        formData.append("images", images[i]);
                }
                dispatch(add_product(formData));
        };

        useEffect(() => {
                if (successMessage) {
                        toast.success(successMessage);
                        dispatch(messageClear());
                        setState({
                                name: "",
                                brand: "",
                                stock: "",
                                price: "",
                                discount: "",
                                description: "",
                        });
                        setImages([]);
                        setImageShow([]);
                        setCategory("");
                        setSearchValue("");
                        setAllCategory(categories);
                        setCateShow(false);
                }
                if (errorMessage) {
                        toast.error(errorMessage);
                        dispatch(messageClear());
                }
        }, [successMessage, errorMessage]);

        return (
                <div className="px-2 lg:px-7 pt-5">
                        <div className="w-full p-4 bg-[#6a5fdf] rounded-md">
                                {/* First Part: Add Product */}
                                <div className="flex justify-between items-center pb-4">
                                        <h1 className="text-[#d0d2d6] text-xl font-bold">Add Product</h1>
                                        <Link
                                                to="/seller/dashboard/products"
                                                className="bg-blue-500 hover:shadow-blue-500 hover:shadow-sm hover:bg-blue-400/60 transition-all duration-300 text-white px-4 py-2 my-2 rounded-md"
                                        >
                                                All Product
                                        </Link>
                                </div>

                                {/* Second Part: Add Product Form */}
                                <div>
                                        <form onSubmit={AddProduct}>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full text-[#d0d2d6]">
                                                        {/* Product Name */}
                                                        <div className="flex flex-col w-full gap-1">
                                                                <label htmlFor="name">Product Name</label>
                                                                <input
                                                                        type="text"
                                                                        id="name"
                                                                        name="name"
                                                                        placeholder="Product Name"
                                                                        value={state.name}
                                                                        onChange={inputHandle}
                                                                        className="px-4 py-2 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/50 border-slate-900 border-2 rounded-md text-[#d0d2d6] overflow-hidden outline-none"
                                                                />
                                                        </div>

                                                        {/* Product  Brand */}
                                                        <div className="flex flex-col w-full gap-1">
                                                                <label htmlFor="brand">Product Brand</label>
                                                                <input
                                                                        type="text"
                                                                        id="brand"
                                                                        name="brand"
                                                                        placeholder="Brand Name"
                                                                        value={state.brand}
                                                                        onChange={inputHandle}
                                                                        className="px-4 py-2 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/50 border-slate-900 border-2 rounded-md text-[#d0d2d6] overflow-hidden outline-none"
                                                                />
                                                        </div>

                                                        {/* Category*/}
                                                        <div className="flex flex-col w-full gap-1 relative">
                                                                <label htmlFor="category">Product Category</label>
                                                                <input
                                                                        readOnly
                                                                        onClick={() => setCateShow(!cateShow)}
                                                                        type="text"
                                                                        id="category"
                                                                        name="category"
                                                                        placeholder="Select Category"
                                                                        value={category}
                                                                        onChange={inputHandle}
                                                                        className="px-4 py-2 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/50 border-slate-900 border-2 rounded-md text-[#d0d2d6] overflow-hidden outline-none"
                                                                />
                                                                {/* Select category */}
                                                                <div
                                                                        className={`absolute top-[101%] bg-slate-600 w-full transition-all p-1 ${
                                                                                cateShow ? "scale-100" : "scale-0"
                                                                        }`}
                                                                >
                                                                        <div className="w-full px-4 py-2 fixed">
                                                                                <input
                                                                                        className="px-3 py-1 focus:border-indigo-500 outline-none bg-transparent border border-slate-700 rounded-md text-[#d0d2d6] overflow-hidden w-full"
                                                                                        type="text"
                                                                                        placeholder="Search..."
                                                                                        value={searchValue}
                                                                                        onChange={categorySearch}
                                                                                />
                                                                        </div>

                                                                        {/* Select */}
                                                                        <div className="pt-14"></div>
                                                                        <div className="flex justify-start items-start flex-col h-[200px] overflow-y-scroll">
                                                                                {allCategory.map((cate, idx) => (
                                                                                        <span
                                                                                                onClick={() => {
                                                                                                        setCateShow(
                                                                                                                false
                                                                                                        );
                                                                                                        setCategory(
                                                                                                                cate?.name
                                                                                                        );
                                                                                                        setSearchValue(
                                                                                                                ""
                                                                                                        );
                                                                                                        setAllCategory(
                                                                                                                categories
                                                                                                        );
                                                                                                }}
                                                                                                className={`px-4 py-2 hover:bg-indigo-500 hover:text-white hover:shadow-md w-full cursor-pointer transition-all duration-300 ${
                                                                                                        category ==
                                                                                                        cate.name
                                                                                                                ? "bg-indigo-500 text-white"
                                                                                                                : ""
                                                                                                }`}
                                                                                                key={idx}
                                                                                        >
                                                                                                {cate.name}
                                                                                        </span>
                                                                                ))}
                                                                        </div>
                                                                </div>
                                                        </div>

                                                        {/* Stock*/}
                                                        <div className="flex flex-col w-full gap-1">
                                                                <label htmlFor="stock">Product Stock</label>
                                                                <input
                                                                        min={0}
                                                                        type="number"
                                                                        id="stock"
                                                                        name="stock"
                                                                        placeholder="Stock"
                                                                        value={state.stock}
                                                                        onChange={inputHandle}
                                                                        className="px-4 py-2 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/50 border-slate-900 border-2 rounded-md text-[#d0d2d6] overflow-hidden outline-none"
                                                                />
                                                        </div>

                                                        {/* Price */}
                                                        <div className="flex flex-col w-full gap-1">
                                                                <label htmlFor="price">Product Price</label>
                                                                <input
                                                                        min={0}
                                                                        type="number"
                                                                        id="price"
                                                                        name="price"
                                                                        placeholder="Price"
                                                                        value={state.price}
                                                                        onChange={inputHandle}
                                                                        className="px-4 py-2 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/50 border-slate-900 border-2 rounded-md text-[#d0d2d6] overflow-hidden outline-none"
                                                                />
                                                        </div>

                                                        {/* Discount*/}
                                                        <div className="flex flex-col w-full gap-1">
                                                                <label htmlFor="discount">Product Discount</label>
                                                                <input
                                                                        min={0}
                                                                        type="number"
                                                                        id="discount"
                                                                        name="discount"
                                                                        placeholder="Discount"
                                                                        value={state.discount}
                                                                        onChange={inputHandle}
                                                                        className="px-4 py-2 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/50 border-slate-900 border-2 rounded-md text-[#d0d2d6] overflow-hidden outline-none"
                                                                />
                                                        </div>

                                                        {/* Description*/}
                                                        <div className="flex flex-col w-full gap-1 col-span-2 ">
                                                                <label htmlFor="description">Product Description</label>
                                                                <textarea
                                                                        cols={5}
                                                                        rows={5}
                                                                        id="description"
                                                                        name="description"
                                                                        placeholder="Description"
                                                                        value={state.description}
                                                                        onChange={inputHandle}
                                                                        className="px-4 py-2 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/50 border-slate-900 border-2 rounded-md text-[#d0d2d6] overflow-hidden outline-none"
                                                                ></textarea>
                                                        </div>

                                                        {/* Image upload */}
                                                        <div className="grid col-span-2 lg:grid-cols-4 grid-cols-1  sm:grid-cols-2 md:grid-cols-3 sm:gap-4 gap-3 w-full text-[#d0d2d6] mb-4 mt-4">
                                                                {imageShow?.map((img, idx) => {
                                                                        return (
                                                                                <div className="h-[250px] w-full relative ">
                                                                                        <label htmlFor={idx}>
                                                                                                <img
                                                                                                        src={img.url}
                                                                                                        alt="image"
                                                                                                        className="w-full h-full rounded-sm cursor-pointer"
                                                                                                />
                                                                                        </label>
                                                                                        <input
                                                                                                type="file"
                                                                                                accept={IMAGE_ACCEPT}
                                                                                                id={idx}
                                                                                                className="hidden"
                                                                                                onChange={(e) => {
                                                                                                        changeImage(
                                                                                                                e.target
                                                                                                                        .files[0],
                                                                                                                idx
                                                                                                        );
                                                                                                        e.target.value =
                                                                                                                "";
                                                                                                }}
                                                                                        />

                                                                                        <span
                                                                                                className="w-[25px] h-[25px] py-2 z-10 cursor-pointer bg-slate-700 hover:bg-slate-600 shadow-md hover:shadow-slate-400 text-white absolute top-0 right-0 rounded-full flex items-center justify-center"
                                                                                                onClick={() =>
                                                                                                        removeImage(idx)
                                                                                                }
                                                                                        >
                                                                                                <IoMdCloseCircle />
                                                                                        </span>
                                                                                </div>
                                                                        );
                                                                })}
                                                                <label
                                                                        htmlFor="image"
                                                                        className="flex justify-center items-center flex-col h-[250px] cursor-pointer border-2 border-dashed hover:border-red-500 w-full text-[#d0d2d6]"
                                                                >
                                                                        <span>
                                                                                <IoMdImages />
                                                                        </span>
                                                                        <p>Select Image</p>
                                                                </label>
                                                                <input
                                                                        type="file"
                                                                        id="image"
                                                                        name="image"
                                                                        accept={IMAGE_ACCEPT}
                                                                        multiple
                                                                        onChange={imageHandle}
                                                                        className="hidden"
                                                                />
                                                        </div>
                                                </div>

                                                {/* button */}
                                                <div className="flex">
                                                        <button
                                                                type="submit"
                                                                className=" h-[40px] bg-red-600  w-full cursor-pointer hover:bg-red-600/50 hover:shadow-red-600 hover:shadow-md text-white py-2 px-7 mb-1 rounded-md "
                                                                disabled={loader}
                                                        >
                                                                {loader ? (
                                                                        <PropagateLoader
                                                                                color="#fff"
                                                                                cssOverride={overrideStyle}
                                                                        />
                                                                ) : (
                                                                        "Add Product"
                                                                )}
                                                        </button>
                                                </div>
                                        </form>
                                </div>
                        </div>
                </div>
        );
};

export default AddProduct;
