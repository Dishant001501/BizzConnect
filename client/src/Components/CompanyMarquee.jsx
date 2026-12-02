
const companies = [
  "Zerodha",
  "Swiggy",
  "Razorpay",
  "Paytm",
  "Zomato",
  "Meesho",
  "Groww",
  "CRED",
];

function CompanyMarquee() {
  return (
    <section className="company-marquee">

     

      <div className="marquee-wrapper">
        <div className="marquee-track">

          {[...companies, ...companies].map((company, index) => (
            <div className="company-name" key={index}>
              {company}
              <span>✳</span>
            </div>
          ))}

        </div>
      </div>

    </section>
  );
}

export default CompanyMarquee;
