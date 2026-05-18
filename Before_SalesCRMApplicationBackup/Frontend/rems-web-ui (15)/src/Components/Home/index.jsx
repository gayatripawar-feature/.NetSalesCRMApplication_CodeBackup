import "./index.css";
import {baseURL_LOGIN} from "../BaseCommunication/constants";
const Home = () => {
    const handleSignIn = () => {
        window.location.href = baseURL_LOGIN;
    };

    const bgImg =
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80";
    const slidingImages = [
        "https://images.unsplash.com/photo-1559526324-593bc073d938?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1611224923853-80b023f01651?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1598257006626-48b0c252070d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1556761175-129418cb2dfe?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=800&q=80",
    ];

    return (
        <div className="home-container" style={{ "--bg-image": `url(${bgImg})` }} >
            {/* RIGHT SIDE CONTENT BOX */}
            <div className="home-card">
                {/* LOGO */}
                <img
                    src="/Logo.png"
                    alt="Company Logo"
                    className="home-logo"
                />

                {/* TITLE */}
                <h2 className="home-title"> Artemis NextGen   </h2>

                <p className="home-subtitle">
                    Smart Automation • Lead Tracking • Sales Pipeline • Follow-ups
                </p>

                {/* SLIDING IMAGES */}
                <div className="slider-wrapper">
                    <div className="slider-track">
                        {[...slidingImages, ...slidingImages].map((img, index) => (
                            <img
                                key={index}
                                src={img}
                                alt="crm-sales"
                                className="slider-image"
                            />
                        ))}
                    </div>
                </div>

                {/* LOGIN BUTTON */}
                <button
                    onClick={handleSignIn}
                    className="login-btn"
                >
                    Login
                </button>
            </div>


        </div>
    );
};

export default Home;

