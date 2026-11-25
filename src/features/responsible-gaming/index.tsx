import HeaderSection from '../../components/HeaderSection';

const ResponsibleGaming = () => {
  return (
    <>
      <HeaderSection
        backUrl="/"
        title="Responsible Gaming"
        showBackButton={true}
        showPlayIcon={false}
        showSupportIcon={false}
      />

      <div className="responsible-gaming-page">
        <div className="responsible-gaming-content">
          <h1>Responsible Gaming</h1>
          <p className="responsible-gaming-updated">Last updated: March 2026</p>

          <section>
            <h2>1. Nature of the Game</h2>
            <p>
              Ludo Room is a real-money skill-based gaming platform. While Ludo
              involves elements of skill and strategy, outcomes may also be
              influenced by chance (dice rolls). By using this platform, you
              acknowledge that you understand the nature of the game and the
              risks associated with real-money gaming.
            </p>
          </section>

          <section>
            <h2>2. Financial Risk</h2>
            <p>
              You may lose some or all of the money you deposit or bet on this
              platform. Only play with money you can afford to lose. Ludo Room
              does not guarantee any winnings or returns on your deposits. Past
              performance or winnings by other players do not indicate future
              results.
            </p>
          </section>

          <section>
            <h2>3. Age & Eligibility</h2>
            <p>
              You must be at least 18 years of age to use this platform.
              Real-money gaming is <strong>not available</strong> to residents
              of the following Indian states: Assam, Telangana, Nagaland, Andhra
              Pradesh, and Sikkim. By using this platform, you confirm that you
              meet these eligibility requirements and that online skill-based
              gaming is legal in your jurisdiction.
            </p>
          </section>

          <section>
            <h2>4. No Guarantee of Service</h2>
            <p>
              While we strive for 100% uptime and a seamless experience, Ludo
              Room does not guarantee uninterrupted access to the platform.
              Technical issues, server downtime, or maintenance may temporarily
              affect gameplay. We are not liable for any losses incurred due to
              service interruptions.
            </p>
          </section>

          <section>
            <h2>5. Play Responsibly</h2>
            <p>
              We encourage all players to practice responsible gaming. If you
              feel that your gaming habits are becoming problematic, please take
              a break or reach out to our support team. Do not borrow money to
              play. Set personal limits on how much time and money you spend on
              the platform.
            </p>
          </section>

          <section>
            <h2>6. Account Security</h2>
            <p>
              You are solely responsible for maintaining the confidentiality of
              your account credentials. Ludo Room is not responsible for any
              unauthorized access to your account resulting from your failure to
              secure your login information. Do not share your password or OTP
              with anyone.
            </p>
          </section>

          <section>
            <h2>7. Withdrawal & Transactions</h2>
            <p>
              Withdrawals are subject to verification and processing times.
              While we aim for instant withdrawals, delays may occur due to
              banking procedures, KYC verification, or fraud prevention checks.
              Ludo Room reserves the right to withhold or reverse transactions
              in cases of suspected fraud or policy violations.
            </p>
          </section>

          <section>
            <h2>8. Anti-Cheating & Fair Play</h2>
            <p>
              Ludo Room employs an anti-cheat system to maintain fair play. Any
              player found using bots, hacks, multi-accounting, or any unfair
              means will have their account permanently banned and any remaining
              balance forfeited. Decisions made by the anti-cheat system are
              final.
            </p>
          </section>

          <section>
            <h2>9. Tax Liability</h2>
            <p>
              Winnings from online gaming may be subject to tax under Indian law
              (including TDS under Section 194BA of the Income Tax Act). You are
              solely responsible for reporting and paying any applicable taxes
              on your winnings. Ludo Room will deduct TDS as required by law.
            </p>
          </section>

          <section>
            <h2>10. Limitation of Liability</h2>
            <p>
              To the fullest extent permitted by law, Ludo Room, its owners,
              employees, and affiliates shall not be liable for any direct,
              indirect, incidental, or consequential damages arising from the
              use of this platform. This includes but is not limited to
              financial losses, data loss, or loss of opportunity.
            </p>
          </section>

          <section>
            <h2>11. Changes to This Policy</h2>
            <p>
              Ludo Room reserves the right to modify this policy at any time.
              Continued use of the platform after any changes constitutes your
              acceptance of the updated terms.
            </p>
          </section>

          <div className="responsible-gaming-acknowledgement">
            <p>
              <strong>
                By registering on and/or using Ludo Room, you acknowledge that
                you have read, understood, and agree to all of the above risks
                and conditions.
              </strong>
            </p>
          </div>

          <div className="responsible-gaming-contact">
            <p>
              <strong>Ludoroom Services Pvt Ltd</strong>
              <br />
              Email:{' '}
              <a href="mailto:support@ludoroom.com">support@ludoroom.com</a>
              <br />
              Phone: 916-410-4084
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default ResponsibleGaming;
