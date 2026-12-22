import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Chart from "react-apexcharts";
import moment from "moment";
import { FiArrowUpRight, FiBox, FiClock, FiDollarSign, FiMessageCircle, FiPlus, FiShoppingBag, FiUsers } from "react-icons/fi";

function ActivityChart() {
        const [period, setPeriod] = useState(10);
        const [measure, setMeasure] = useState("paid");
        const activity = useSelector(state => state.dashboard.activity);
        const months = activity.slice(-period);
        const paid = measure === "paid";
        const label = paid ? "Paid orders ($)" : "Order count";
        const data = months.map(item => item[measure]);
        const format = value => (paid ? "$" : "") + Math.round(value).toLocaleString("en-US");
        const options = {
                chart: { fontFamily: "inherit", foreColor: "#707584", toolbar: { show: true }, zoom: { enabled: false } },
                colors: [paid ? "#415fe8" : "#bc570d"],
                dataLabels: { enabled: false },
                grid: { borderColor: "#e4e7ef", strokeDashArray: 4 },
                fill: { type: "gradient", gradient: { opacityFrom: 0.42, opacityTo: 0.03, shadeIntensity: 0, stops: [0,100] } },
                stroke: { curve: "smooth", width: 3 },
                markers: { size: 4, strokeWidth: 2 },
                xaxis: {
                        categories: months.map(({ month }) => moment.utc(month, "YYYY-MM").locale("en").format("MMM")),
                        axisTicks: { show: false }, axisBorder: { show: false },
                        labels: { hideOverlappingLabels: true },
                },
                yaxis: { min: 0, tickAmount: 4, labels: { formatter: format } },
                tooltip: { y: { formatter: format } },
        };
        return (
                <section className="panel chart-panel">
                        <div className="panel-head">
                                <div><h2>Store activity</h2><small>By order date · UTC</small></div>
                                <select aria-label="Chart period" value={period} onChange={e => setPeriod(Number(e.target.value))}>
                                        {[10,6,3].map(n => <option key={n} value={n}>{n} months</option>)}
                                </select>
                        </div>
                        <div className="chart-summary">
                                <strong>{format(data.reduce((sum, value) => sum + value, 0))}</strong>
                                <div>
                                        <button aria-pressed={paid} onClick={() => setMeasure("paid")}>Paid value</button>
                                        <button aria-pressed={!paid} onClick={() => setMeasure("orders")}>Orders</button>
                                </div>
                        </div>
                        {months.length > 0 && <Chart options={options} series={[{ name: label, data }]} type="area" height={230} />}
                </section>
        );
}

export default function Overview({ admin = false }) {
        const { totalSale, totalProduct, totalOrder, totalSeller, totalPendingOrder, recentOrders, recentMessages } = useSelector(state => state.dashboard);
        const { userInfo } = useSelector(state => state.auth);
        const root = admin ? "/admin/dashboard" : "/seller/dashboard";
        const chat = root + (admin ? "/chat-seller" : "/chat-customer");
        const stats = [
                ["Total sales", "$" + (totalSale ?? 0).toLocaleString(), <FiDollarSign />],
                ["Products", totalProduct, <FiBox />],
                ...(admin ? [["Sellers",totalSeller, <FiUsers />]] : []),
                ["Orders", totalOrder, <FiShoppingBag />],
                ...(!admin ? [["Pending orders",totalPendingOrder, <FiClock />]] : []),
        ];

        return (
                <div className="overview">
                        <div className="overview-heading">
                                <div>
                                        <h1>{admin ? "Marketplace overview" : "Store overview"}</h1>
                                        <p>{moment().format("dddd, MMMM D, YYYY")}</p>
                                </div>
                                <Link to={root + (admin ? "/orders" : "/add-product")}>
                                        {admin ? <FiShoppingBag /> : <FiPlus />}{admin ? "Manage orders" : "Add product"}
                                </Link>
                        </div>
                        <div className="metrics">
                                {stats.map(([label, value, icon]) => (
                                        <section key={label} className="panel metric">
                                                <span>{icon}</span>
                                                <div><h2>{label}</h2><strong>{value ?? 0}</strong></div>
                                        </section>
                                ))}
                        </div>
                        <div className="overview-middle">
                                <ActivityChart />
                                <section className="panel inbox">
                                        <div className="panel-head">
                                                <h2>{admin ? "Seller messages" : "Customer messages"}</h2>
                                                <Link to={chat}>View all <FiArrowUpRight /></Link>
                                        </div>
                                        {recentMessages?.length ? recentMessages.map(message => (
                                                <Link key={message._id} className="message" to={chat}>
                                                        <span className="avatar">{(message.senderName || "?").split(" ").map(part => part[0]).slice(0, 2).join("")}</span>
                                                        <div><strong>{String(message.senderId) === userInfo?._id ? "You" : message.senderName}</strong>
                                                                <time>{moment(message.createdAt).fromNow()}</time></div>
                                                        <p>{message.message}</p>
                                                </Link>
                                        )) : (
                                                <div className="empty-inbox">
                                                        <FiMessageCircle />
                                                        <strong>No messages yet</strong>
                                                        <p>New conversations will appear here.</p>
                                                </div>
                                        )}
                                </section>
                        </div>
                        <section className="panel">
                                <div className="panel-head">
                                        <h2>Recent orders</h2>
                                        <Link to={root + "/orders"}>View all <FiArrowUpRight /></Link>
                                </div>
                                <div className="overflow-x-auto">
                                        <table>
                                                <thead><tr><th>Product / Order ID</th><th>Amount</th><th>Payment</th><th>Delivery</th><th>Action</th></tr></thead>
                                                <tbody>
                                                        {recentOrders?.map(order => (
                                                                <tr key={order._id}>
                                                                        <td>
                                                                                <div className="order-preview">
                                                                                        {order.products?.[0]?.images?.[0] && <img src={order.products[0].images[0]} alt="" />}
                                                                                        <div>
                                                                                                <strong>{order.products?.[0]?.name}{order.products?.length > 1 && " +" + (order.products.length - 1)}</strong>
                                                                                                <small>#{order._id}</small>
                                                                                        </div>
                                                                                </div>
                                                                        </td>
                                                                        <td>${order.price ?? order.totalAmount}</td>
                                                                        <td><span className="payment-pill">{order.paymentStatus}</span></td>
                                                                        <td><span className="delivery-pill" data-status={order.deliveryStatus}>{order.deliveryStatus}</span></td>
                                                                        <td><Link to={root + "/order/details/" + order._id}>View <FiArrowUpRight /></Link></td>
                                                                </tr>
                                                        ))}
                                                </tbody>
                                        </table>
                                        {!recentOrders?.length && <p className="py-6 text-center">No orders yet</p>}
                                </div>
                        </section>
                </div>
        );
}
