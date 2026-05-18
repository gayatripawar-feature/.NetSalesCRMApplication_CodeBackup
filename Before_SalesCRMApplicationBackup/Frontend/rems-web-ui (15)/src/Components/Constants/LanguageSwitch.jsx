import React, { useEffect } from "react";
import i18n from "./../utils/i18n";

const LanguageSwitch = () => {
  const changeLocale = (e) => {
    const selectedLanguage = e.target.value;
    i18n.changeLanguage(selectedLanguage);
    window.location.reload();
    // Remove existing language classes from the body
    const languages = ["en", "ar", "ko", "es", "pl"];
    languages.forEach((lang) => {
      document.body.classList.remove(`lang-${lang}`);
    });

    // Add class for the selected language to the body
    document.body.classList.add(`lang-${selectedLanguage}`);
  };

  return (
    <select
      className="lang-switch"
      name="lang"
      id="lang"
      onChange={(e) => changeLocale(e)}
      value={i18n.language} // Ensure the selected language matches the current language
    >
      <option value="en">English</option>
      {/* <option value="ar">عربي</option> */}
      <option value="ko">한국인</option>
      <option value="es">ESPAÑOLA</option>
      <option value="pl">Polski</option>
    </select>
  );
};

export default LanguageSwitch;