import { useState } from 'react';
import { Accordion } from 'react-bootstrap';
import { useParams } from '@/lib/navigation';
import HeaderSection from '../../components/HeaderSection';

const COMPANY = 'Ludoroom Services Pvt Ltd';
const PHONE = '916-410-4084';
const EMAIL = 'support@ludoroom.com';
const WEBSITE = 'www.ludoroom.com';

const Terms = () => {
  const { slug } = useParams();
  const [slugIndex, setSlugIndex] = useState(slug);

  return (
    <>
      <HeaderSection
        backUrl="/"
        title="Legal Policies"
        titleAs="h1"
        showBackButton={true}
        showPlayIcon={false}
        showSupportIcon={false}
      />

      <div
        className="d-flex flex-column align-items-stretch justify-content-start mt-4"
        style={{
          textAlign: 'left',
          borderTop: 'none',
          overflowY: 'auto',
          height: 'calc(100dvh - 90px)',
          paddingBottom: '40px',
        }}
      >
        <Accordion
          activeKey={slugIndex}
          onSelect={(key) => setSlugIndex(typeof key === 'string' ? key : '')}
        >
          <Accordion.Item eventKey="tc">
            <Accordion.Header>Terms & Conditions</Accordion.Header>
            <Accordion.Body>
              <p>
                <strong>Effective Date:</strong> March 2026
              </p>
              <p>
                Welcome to Ludo Room, operated by <strong>{COMPANY}</strong>. By
                accessing or using our platform at {WEBSITE}, you agree to be
                bound by these Terms & Conditions. If you do not agree, please
                do not use the platform.
              </p>

              <h6>1. Eligibility</h6>
              <p>
                You must be at least 18 years old to use Ludo Room. Users from
                the states of Assam, Telangana, Nagaland, Andhra Pradesh, and
                Sikkim are not permitted to play real-money games on this
                platform. Users outside India are also restricted. By
                registering, you confirm that you meet all eligibility criteria.
              </p>

              <h6>2. Account Registration</h6>
              <p>
                You must provide accurate and complete information during
                registration. Each user is allowed only one account. {COMPANY}{' '}
                reserves the right to suspend or terminate accounts that violate
                this policy. You are responsible for all activity under your
                account.
              </p>

              <h6>3. Game of Skill</h6>
              <p>
                Ludo Room offers skill-based games where the outcome is
                predominantly determined by the player's skill, strategy, and
                decision-making. While dice rolls introduce an element of
                chance, the overall outcome across games rewards skilled play.
                This platform operates in compliance with applicable Indian laws
                governing games of skill.
              </p>

              <h6>4. Deposits & Wallet</h6>
              <p>
                Users may add funds to their Ludo Room wallet using UPI, net
                banking, or other supported payment methods. All deposits are
                processed through secure, third-party payment gateways.{' '}
                {COMPANY} does not store your payment credentials. Minimum and
                maximum deposit limits may apply.
              </p>

              <h6>5. Gameplay & Entry Fees</h6>
              <p>
                To participate in real-money games, users must pay an entry fee
                from their wallet balance. Entry fees vary by game mode. A
                platform commission (service fee) is deducted from the prize
                pool of each game. The commission percentage is displayed before
                you join any game.
              </p>

              <h6>6. Winnings & Withdrawals</h6>
              <p>
                Winnings are credited to your Ludo Room wallet after each game.
                You may withdraw your winnings via UPI, IMPS, Paytm, or bank
                transfer. Withdrawals are subject to KYC verification and may
                take up to 24 hours to process, though most are instant.{' '}
                {COMPANY} reserves the right to delay or withhold withdrawals in
                cases of suspected fraud or policy violations.
              </p>

              <h6>7. KYC Verification</h6>
              <p>
                To comply with regulatory requirements, users must complete Know
                Your Customer (KYC) verification before making withdrawals above
                a certain threshold. You will be required to submit a valid
                government-issued ID (Aadhaar, PAN card) and may need to verify
                your bank account details.
              </p>

              <h6>8. Fair Play & Anti-Cheating</h6>
              <p>
                Ludo Room employs an advanced anti-cheat system to ensure fair
                play. The following are strictly prohibited: use of bots, hacks,
                or automated scripts; multi-accounting or collusion with other
                players; intentional disconnection or manipulation of game
                results; exploiting bugs or vulnerabilities. Violations will
                result in permanent account suspension and forfeiture of
                balance.
              </p>

              <h6>9. Platform Commission</h6>
              <p>
                {COMPANY} charges a service fee (commission) on games played.
                This fee is deducted from the total prize pool before winnings
                are distributed. The applicable commission rate is clearly shown
                before you enter any game.
              </p>

              <h6>10. TDS (Tax Deducted at Source)</h6>
              <p>
                As per Section 194BA of the Income Tax Act, 1961, TDS at the
                rate of 30% is applicable on net winnings exceeding the
                threshold prescribed by law. {COMPANY} will deduct TDS as
                required and provide users with TDS certificates. Users are
                responsible for filing their own tax returns and reporting
                gaming income.
              </p>

              <h6>11. Responsible Gaming</h6>
              <p>
                {COMPANY} promotes responsible gaming. We encourage users to:
                set personal limits on deposits and playing time; take regular
                breaks; not play with borrowed money; seek help if gaming
                becomes compulsive. If you believe you have a gaming problem,
                contact our support team or visit a professional counseling
                service.
              </p>

              <h6>12. Intellectual Property</h6>
              <p>
                All content on Ludo Room — including logos, graphics, game
                assets, text, and software — is the intellectual property of{' '}
                {COMPANY} and is protected under applicable copyright and
                trademark laws. You may not reproduce, distribute, or create
                derivative works without written permission.
              </p>

              <h6>13. Limitation of Liability</h6>
              <p>
                {COMPANY} shall not be liable for: losses arising from gameplay
                or betting decisions; service interruptions, bugs, or technical
                failures; unauthorized access to your account due to your
                negligence; any indirect, incidental, or consequential damages.
                Our total liability shall not exceed the amount held in your
                wallet at the time of the claim.
              </p>

              <h6>14. Indemnification</h6>
              <p>
                You agree to indemnify and hold harmless {COMPANY}, its
                directors, employees, and agents from any claims, losses, or
                damages arising from your use of the platform, violation of
                these terms, or infringement of any third-party rights.
              </p>

              <h6>15. Modifications</h6>
              <p>
                {COMPANY} may update these Terms & Conditions at any time.
                Changes will be posted on this page with an updated effective
                date. Continued use of the platform after any changes
                constitutes acceptance of the revised terms.
              </p>

              <h6>16. Governing Law & Dispute Resolution</h6>
              <p>
                These Terms shall be governed by the laws of India. Any disputes
                arising from or related to these terms or the use of Ludo Room
                shall be subject to the exclusive jurisdiction of the courts in
                New Delhi, India. Parties agree to attempt resolution through
                mediation before pursuing litigation.
              </p>

              <h6>17. Contact</h6>
              <p>
                <strong>{COMPANY}</strong>
                <br />
                Email: {EMAIL}
                <br />
                Phone: {PHONE}
                <br />
                Website: {WEBSITE}
              </p>
            </Accordion.Body>
          </Accordion.Item>

          <Accordion.Item eventKey="refunds">
            <Accordion.Header>Cancellation & Refund Policy</Accordion.Header>
            <Accordion.Body>
              <p>
                <strong>Effective Date:</strong> March 2026
              </p>

              <h6>1. Deposits</h6>
              <p>
                All deposits made to your Ludo Room wallet are final and
                non-refundable once the funds are credited. Please ensure you
                enter the correct amount before confirming a deposit.
              </p>

              <h6>2. Failed Transactions</h6>
              <p>
                If a deposit transaction fails but the amount is debited from
                your bank/UPI account, the amount will be automatically refunded
                to your source account within 5-7 business days. If you do not
                receive the refund within this period, please contact our
                support team with the transaction details.
              </p>

              <h6>3. Game Entry Fees</h6>
              <p>
                Once you join a game and the match begins, the entry fee is
                non-refundable. If a game is cancelled by the system before it
                starts (e.g., due to server issues or opponent not joining),
                your entry fee will be refunded to your wallet immediately.
              </p>

              <h6>4. Disputed Games</h6>
              <p>
                If you believe a game result was unfair due to a technical
                glitch or system error, you may raise a dispute through our
                support chat within 24 hours of the game. {COMPANY} will review
                the game logs and, if the dispute is valid, issue an appropriate
                refund or compensation at its sole discretion.
              </p>

              <h6>5. Account Closure</h6>
              <p>
                If you wish to close your account, any remaining wallet balance
                (excluding bonus credits) can be withdrawn subject to KYC
                verification. Bonus or promotional credits are non-withdrawable
                and will be forfeited upon account closure.
              </p>

              <h6>6. Promotional Credits & Bonuses</h6>
              <p>
                Bonus credits, referral earnings, and promotional rewards are
                subject to their own terms. These are generally non-refundable
                and may have usage requirements before they become withdrawable.
              </p>

              <h6>7. Contact for Refund Queries</h6>
              <p>
                For any refund-related queries, contact us at:
                <br />
                Email: {EMAIL}
                <br />
                Phone: {PHONE}
                <br />
                Support: <a href="/support">ludoroom.com/support</a>
              </p>
            </Accordion.Body>
          </Accordion.Item>

          <Accordion.Item eventKey="privacy" className="w-100">
            <Accordion.Header>Privacy Policy</Accordion.Header>
            <Accordion.Body>
              <p>
                <strong>Effective Date:</strong> March 2026
              </p>
              <p>
                {COMPANY} ("we", "us", "our") is committed to protecting your
                privacy. This policy explains how we collect, use, and safeguard
                your information when you use Ludo Room.
              </p>

              <h6>1. Information We Collect</h6>
              <p>
                <strong>Personal Information:</strong> Name, phone number, email
                address, date of birth, and government-issued ID (for KYC
                verification).
              </p>
              <p>
                <strong>Financial Information:</strong> UPI ID, bank account
                details, and transaction history (processed via secure
                third-party payment gateways — we do not store full payment
                credentials).
              </p>
              <p>
                <strong>Device & Usage Information:</strong> IP address, device
                type, browser, operating system, app version, gameplay data, and
                session duration.
              </p>

              <h6>2. How We Use Your Information</h6>
              <p>
                We use your information to: create and manage your account;
                process deposits, withdrawals, and transactions; verify your
                identity (KYC/AML compliance); detect and prevent fraud,
                cheating, and abuse; improve our platform, games, and user
                experience; send important account notifications; comply with
                legal and regulatory obligations.
              </p>

              <h6>3. Data Sharing</h6>
              <p>
                We do not sell your personal information. We may share data
                with: payment gateway providers (to process transactions); KYC
                verification services (to verify identity); law enforcement or
                regulatory authorities (when required by law); analytics
                providers (anonymized data only, to improve services).
              </p>

              <h6>4. Data Security</h6>
              <p>
                We implement industry-standard security measures including
                encryption (SSL/TLS), secure servers, access controls, and
                regular security audits. However, no method of transmission over
                the internet is 100% secure, and we cannot guarantee absolute
                security.
              </p>

              <h6>5. Data Retention</h6>
              <p>
                We retain your data for as long as your account is active and
                for a reasonable period thereafter as required by law (typically
                5-8 years for financial records). You may request deletion of
                your account data by contacting support, subject to legal
                retention requirements.
              </p>

              <h6>6. Cookies</h6>
              <p>
                Ludo Room may use cookies and similar technologies to maintain
                sessions, remember preferences, and analyze usage patterns. You
                can manage cookie settings through your browser.
              </p>

              <h6>7. Third-Party Links</h6>
              <p>
                Our platform may contain links to third-party websites or
                services. We are not responsible for the privacy practices of
                these external sites.
              </p>

              <h6>8. Your Rights</h6>
              <p>
                You have the right to: access and review the personal data we
                hold about you; correct inaccurate information; request deletion
                of your data (subject to legal requirements); opt out of
                promotional communications.
              </p>

              <h6>9. Children's Privacy</h6>
              <p>
                Ludo Room is not intended for users under the age of 18. We do
                not knowingly collect information from minors. If we become
                aware that a minor has registered, we will terminate the account
                immediately.
              </p>

              <h6>10. Changes to This Policy</h6>
              <p>
                We may update this Privacy Policy from time to time. Changes
                will be posted on this page. Continued use of the platform
                constitutes acceptance of the updated policy.
              </p>

              <h6>11. Contact</h6>
              <p>
                For privacy-related queries:
                <br />
                <strong>{COMPANY}</strong>
                <br />
                Email: {EMAIL}
                <br />
                Phone: {PHONE}
              </p>
            </Accordion.Body>
          </Accordion.Item>

          <Accordion.Item eventKey="aml">
            <Accordion.Header>Anti-Money Laundering Policy</Accordion.Header>
            <Accordion.Body>
              <p>
                <strong>Effective Date:</strong> March 2026
              </p>
              <p>
                {COMPANY} is committed to preventing its platform from being
                used for money laundering or terrorist financing activities.
                This policy outlines the measures we take to detect and prevent
                such activities.
              </p>

              <h6>1. KYC Requirements</h6>
              <p>
                All users must complete identity verification before withdrawing
                funds. This includes submitting a valid government-issued photo
                ID (Aadhaar card, PAN card, or passport) and verifying bank
                account ownership. Enhanced due diligence may be applied for
                high-value transactions.
              </p>

              <h6>2. Transaction Monitoring</h6>
              <p>
                {COMPANY} monitors all transactions for suspicious activity,
                including: unusually large or frequent deposits/withdrawals;
                patterns inconsistent with normal gameplay; rapid movement of
                funds through the platform without gameplay; use of multiple
                payment methods or accounts.
              </p>

              <h6>3. Suspicious Activity Reporting</h6>
              <p>
                If suspicious activity is detected, {COMPANY} reserves the right
                to: temporarily freeze the account pending investigation;
                request additional documentation or information; report the
                activity to the Financial Intelligence Unit (FIU-IND) or other
                relevant authorities; permanently suspend the account if
                violations are confirmed.
              </p>

              <h6>4. Record Keeping</h6>
              <p>
                We maintain records of all transactions, KYC documents, and
                suspicious activity reports for a minimum of 5 years, as
                required under the Prevention of Money Laundering Act (PMLA),
                2002.
              </p>

              <h6>5. Employee Training</h6>
              <p>
                Our team is trained to recognize and report suspicious
                transactions. We regularly update our procedures to stay
                compliant with evolving AML regulations.
              </p>

              <h6>6. Cooperation with Authorities</h6>
              <p>
                {COMPANY} cooperates fully with law enforcement and regulatory
                bodies in the investigation of money laundering, fraud, and
                other financial crimes.
              </p>

              <h6>7. Contact</h6>
              <p>
                To report suspicious activity or for AML-related queries:
                <br />
                Email: {EMAIL}
                <br />
                Phone: {PHONE}
              </p>
            </Accordion.Body>
          </Accordion.Item>

          <Accordion.Item eventKey="about">
            <Accordion.Header>About Us</Accordion.Header>
            <Accordion.Body>
              <p>
                <strong>{COMPANY}</strong> operates Ludo Room — India's trusted
                real-money Ludo gaming platform.
              </p>

              <h6>Our Mission</h6>
              <p>
                To provide a fair, secure, and entertaining platform where Ludo
                enthusiasts can test their skills and earn real rewards. We
                believe in bringing the classic board game experience online
                while ensuring complete transparency, fair play, and instant
                payouts.
              </p>

              <h6>What We Offer</h6>
              <p>
                <strong>Multiple Game Modes:</strong> Classic Ludo (Rich &
                Lite), Snakes Sprint, Ludo League tournaments, and more.
              </p>
              <p>
                <strong>Real-Money Gaming:</strong> Compete against real players
                and win real cash that you can withdraw instantly.
              </p>
              <p>
                <strong>Fair Play Guaranteed:</strong> Advanced anti-cheat
                technology ensures every game is played on a level field. No
                bots, no hacks.
              </p>
              <p>
                <strong>Instant Withdrawals:</strong> Withdraw your winnings to
                UPI, Paytm, IMPS, or your bank account — most withdrawals are
                processed within minutes.
              </p>
              <p>
                <strong>24/7 Support:</strong> Our dedicated support team is
                available round the clock via live chat to assist with any
                queries.
              </p>

              <h6>Our Numbers</h6>
              <p>
                50,000+ active players | 10 Lakh+ games played | 5 Crore+ in
                cash prizes distributed
              </p>

              <h6>Legal & Compliance</h6>
              <p>
                Ludo Room operates as a game of skill in compliance with
                applicable Indian laws. We are committed to responsible gaming,
                KYC/AML compliance, and transparent operations.
              </p>

              <h6>Contact Us</h6>
              <p>
                <strong>{COMPANY}</strong>
                <br />
                Email: {EMAIL}
                <br />
                Phone: {PHONE}
                <br />
                Website: {WEBSITE}
              </p>
            </Accordion.Body>
          </Accordion.Item>

          <Accordion.Item eventKey="contact">
            <Accordion.Header>Contact Us</Accordion.Header>
            <Accordion.Body>
              <p>
                <strong>{COMPANY}</strong>
              </p>
              <p>Email: {EMAIL}</p>
              <p>Phone: {PHONE}</p>
              <p>Website: {WEBSITE}</p>
              <a href="/support">
                <p>Live Chat Support</p>
              </a>
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </div>
    </>
  );
};

export default Terms;
