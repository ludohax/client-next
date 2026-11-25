import type { Tournament } from '@/lib/models';
import React, { useState } from 'react';
const iconWinInstant = '/media/icons/icon-lightning-bolt-circle.png';
const iconHeart = '/media/icons/icon-heart-circle.png';
const iconDoor = '/media/icons/icon-door.png';
const iconFirstPrize = '/media/icons/icon-seal-variant.png';
const iconChevronDown = '/media/icons/icon-chevron-up.png';
const iconExploreOtherTournament = '/media/icons/icon-door-sliding-lock.png';
const iconSeal = '/media/icons/icon-seal.png';
const iconPrizeDistribution = '/media/icons/icon-seal-variant-light-blue.png';
const iconInvoice = '/media/icons/icon-invoice-list.png';

import { Accordion, Button } from 'react-bootstrap';
import { useNavigate } from '@/lib/navigation';

const LudoTournamentJoinPage = ({
  dataTournament,
}: {
  dataTournament: Tournament;
}) => {
  const [isHindi, setIsHindi] = useState(false);

  return (
    <div className="ludo-tournament-join-page">
      <div className="entry-left-text">
        <img src={iconHeart} alt="" />
        <span
          className={dataTournament?.entriesLeft == 0 ? 'text-red' : ''}
          style={{
            color: dataTournament?.entriesLeft === 0 ? '#FF3333' : undefined,
          }}
        >
          You have {dataTournament?.entriesLeft} out of{' '}
          {dataTournament?.allowedEntriesPerUser} entries left
        </span>
      </div>

      {dataTournament?.status &&
        (dataTournament?.status === 'ENDED' ||
        dataTournament?.nEntries == dataTournament?.maxEntries ? (
          <ExploreOtherTournament dataTournament={dataTournament} />
        ) : (
          <FirstPrizeInfo dataTournament={dataTournament} />
        ))}

      <div className="prize-pool-content">
        <div className="title">
          <div className="text">Prize pool</div>
          <div className="amount">₹{dataTournament?.prizePool ?? '-'}</div>
        </div>
        <div className="tournament-entries">
          <div className="heading">Tournament Entries</div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{
                width: `${
                  (dataTournament?.nEntries / dataTournament?.maxEntries) * 100
                }%`,
              }}
            ></div>
          </div>
          <div className="fill-amount">
            {dataTournament?.nEntries}/{dataTournament?.maxEntries} filled
          </div>
        </div>
        <ul className="tournament-statistics">
          <li>
            <img src={iconDoor} alt="icon-entry-fee" />
            <div>
              <div className="title">Fee Per Entry</div>
              <div className="amount">₹{dataTournament?.entryFee ?? '-'}</div>
            </div>
          </li>
          <li>
            <img src={iconFirstPrize} alt="icon-first-prize" />
            <div>
              <div className="title">First Prize</div>
              <div className="amount">
                {dataTournament?.prizes &&
                  (dataTournament?.prizes[0]?.prizeTitle ??
                    `₹${dataTournament?.prizes[0]?.prize}`)}
              </div>
            </div>
          </li>
        </ul>
      </div>

      {/* Tournament Details */}
      {/* <div className="tournament-details">
                <div className="title">Tournament details</div>
                <img src={iconDiamond} alt="tournament-details-icon" className='tournament-details-icon' />
                <ul>
                    <li><span>Tournament starts</span><span>2 SEP 2024, 01:00 AM </span></li>
                    <li><span>Tournament closes</span><span>3 SEP 2024, 01:00 AM </span></li>
                    <li><span>Results out on</span><span>3 SEP 2024, 01:45 AM </span></li>
                </ul>
            </div> */}

      <div className="prize-distribution">
        <div className="title">Prize Distribution</div>
        <img
          src={iconPrizeDistribution}
          alt="prize-distribution-icon"
          className="prize-distribution-icon"
        />
        {/* <div className="prize-content">
					<div className="content-title">
						<div className="instant-text">Instant prize</div>
						<div className="minimum-score-text">On Minimum score of 350</div>
					</div>
					<div className="amount">₹10</div>
				</div> */}
        <ul>
          {dataTournament?.prizes?.map(
            (prizeData, index: React.Key | null | undefined) => (
              <li key={index}>
                <div className="position">Rank: {prizeData.rank}</div>
                <div className="amount">
                  {prizeData.prizeTitle ?? '₹' + prizeData.prize}
                </div>
              </li>
            ),
          )}
        </ul>
      </div>

      <div className="game-rule-faq">
        <div className="title">
          Game Rules & FAQ{' '}
          <Button
            className="btn-language-change"
            onClick={() => setIsHindi(!isHindi)}
          >
            {!isHindi ? 'हिंदी' : 'English'}
          </Button>
        </div>
        {/* <img
					src={iconInvoice}
					alt="game-rule-faq-icon"
					className="game-rule-faq-icon"
				/> */}
        {isHindi ? <HindiGameRules /> : <EnglishGameRules />}
      </div>
    </div>
  );
};

function ExploreOtherTournament({
  dataTournament,
}: {
  dataTournament: Tournament;
}) {
  const navigate = useNavigate();
  return (
    <div className="explore-other-tournament">
      <div className="explore-other-tournament-icon">
        <img src={iconExploreOtherTournament} alt="" />
      </div>
      <div className="explore-other-tournament-title">
        {dataTournament?.status &&
          (dataTournament?.status === 'ENDED'
            ? 'Oops! Tournament Has Ended'
            : 'Oops! Tournament is Full')}
      </div>
      <div className="explore-other-tournament-content">
        {dataTournament?.status &&
          (dataTournament?.status === 'ENDED'
            ? 'Results Declared'
            : 'You can Play Other Tournaments')}
      </div>
      <div className="explore-other-tournament-button">
        <Button
          onClick={() => {
            navigate('/ludo-tournament');
          }}
        >
          Explore Other Tournaments
        </Button>
      </div>
    </div>
  );
}

function EnglishGameRules() {
  return (
    <div className="faq-section">
      <Accordion>
        <Accordion.Item eventKey="0">
          <Accordion.Header>General Game Format Rules</Accordion.Header>
          <Accordion.Body>
            <p>
              <span className="bold">Total Moves:</span> Each player has 36
              moves to complete the game.
            </p>
            <p>
              <span className="bold">Time Limit per Move:</span> Players have 15
              seconds to make each move. If a player misses a move 6 times, they
              will be exited from the game, and their current score will be
              final.
            </p>
            <p>
              <span className="bold d-block">Scoring:</span>
            </p>
            <ul>
              <li>
                Moving one box earns <span className="bold">1 point.</span>
              </li>
              <li>
                Get <span className="bold">10 Extra score</span> when your token
                reach at final position.
              </li>
              <li>
                Players can tap on tokens to see the points each token carries.
              </li>
            </ul>
            <p>
              <span className="bold">Extra Moves:</span> Players get extra moves
              when,
            </p>
            <ul>
              <li>
                They kill a token placed in a fixed position on the board.
              </li>
              <li>A token reaches the Home position.</li>
            </ul>
            <p>
              <span className="bold">Token Cutting:</span> Each game has 36 open
              moves, with <span className="bold">8-10 tokens</span> available to
              cut for extra points.
            </p>
            <p>
              <span className="bold">Board Setup: </span>All players have the
              same board layout, with tokens placed in the same starting
              positions.
            </p>
            <p>
              <span className="bold">Dice Rolls:</span>
            </p>
            <ul>
              <li>
                Every player receives an equal number of each dice value (1, 2,
                3, 4, 5, and 6).
              </li>
              <li>
                The dice values are arranged in random order, so players get a
                different sequence of rolls.
              </li>
            </ul>
            <p>
              <span className="bold">Objective:</span> Score the highest points
              by cutting tokens and reaching Home quickly to rank at the top of
              the leaderboard.
            </p>
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="1">
          <Accordion.Header>
            Game Tie: Prize Distribution [Important]
          </Accordion.Header>
          <Accordion.Body>
            <p>
              <span className="bold">Equal Ranks:</span>
            </p>
            <p>
              If two or more players achieve the same score, they are considered
              to have the same rank. The prize pool for their ranks will be
              combined and distributed equally among them.
            </p>
            <p>
              <span className="bold d-block">1. Tied 1st Place:</span>
            </p>
            <p>
              If two players tie for 1st, they split the prize for 1st and 2nd
              place equally. The next player gets the 3rd place prize.
            </p>
            <p>Example:</p>
            <ul>
              <li>1st place prize: ₹1000</li>
              <li>2nd place prize: ₹500</li>
              <li>
                If two players tie for 1st, they split ₹1500 (₹1000 + ₹500), so
                each gets ₹750.
              </li>
              <li>The next player receives ₹300 for 3rd place.</li>
            </ul>
            <p>
              <span className="bold d-block">2. Multiple Players Tie:</span>
            </p>
            <p>
              If three or more players tie, they share the combined prizes for
              their positions equally.
            </p>
            <p>Example:</p>
            <ul>
              <li>Three players tie for 1st place</li>
              <li>
                They split the total of 1st, 2nd, and 3rd place prizes equally.
              </li>
            </ul>
            <hr />
            <p>
              <span className="d-block bold">Last Winning Position Tie:</span>
            </p>
            <p>
              If a tie occurs at the last winning position, players share the
              prize equally with no extra positions added.
            </p>
            <p>Example:</p>
            <ul>
              <li>
                If two players tie for the last prize position of ₹200, they
                each receive ₹100.
              </li>
            </ul>
            <hr />
            <p>
              <span className="bold">Leaderboard Display:</span>
            </p>
            <p>
              Tied players will show up at the same position on the leaderboard,
              with the next ranking adjusted (e.g., no 2nd place if two players
              tie for 1st).
            </p>
            <hr />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="2">
          <Accordion.Header>Frequently asked questions</Accordion.Header>
          <Accordion.Body>
            <p>
              <span className="bold d-block">
                What color tokens will I play with?
              </span>
              You'll always be assigned the random color tokens. All players in
              the game will play with the random color tokens.
            </p>
            <p>
              <span className="bold d-block">
                The other tokens on the board aren't moving. Is this normal?
              </span>
              Yes, this is normal. Only your color tokens will move; the other
              tokens will remain stationary.
            </p>
            <p>
              <span className="bold d-block">
                Are the other static tokens placed identically for all
                participants?
              </span>
              Yes, all players are provided with identical boards, where these
              tokens occupy the same positions.
            </p>
            <p>
              <span className="bold d-block">
                What is the Timebank feature?
              </span>
              Timebank provides 15 seconds for each auto turn in every game. You
              receive a total of 6 auto turns, each lasting 15 seconds. If you
              miss your turn 6 times, you will be exited from the game, and your
              current score will be declared.
            </p>
            <p>
              <span className="bold d-block">
                What happens if I cut a token?
              </span>
              When you cut another token, you earn points equal to the number of
              moves that token is away from its Home position. For example, if
              the token is 10 moves ahead of its Home position, you'll receive
              10 points. You can also check the score by tapping on that token.
            </p>
            <p>
              <span className="bold d-block">How can I earn points?</span>
              You earn one point for every box you move forward. Additionally,
              cutting another token gives you points based on the token's
              distance from Home. You can also earn an extra 10 points when your
              token reaches the final position.
            </p>
            <p>
              <span className="bold d-block">
                Can I submit more than one score?
              </span>
              Yes, you can participate in a tournament multiple times to submit
              different scores.
            </p>
            <p>
              <span className="bold d-block">
                When does the tournament conclude?
              </span>
              The tournament ends when the specified time limit, indicated at
              the start of the event, runs out or when the entries gets filled.
            </p>
            <p>
              <span className="bold d-block">
                Can I view the scores and rankings of other participants?
              </span>
              Yes, you can view the scores and rankings of all players
              participating in the tournament from the leaderboard.
            </p>
            <p>
              <span className="bold d-block">
                Why do I receive an "Extra Move" when a token reaches home?
              </span>
              Whenever you successfully bring a token to Home, you are awarded
              an extra move. It's beneficial to bring as many tokens home as
              possible to increase your winning chances.
            </p>
            <p>
              <span className="bold d-block">
                Is there an option to skip my turn?
              </span>
              No, skipping your turn is not allowed in this game.
            </p>
            <p>
              <span className="bold d-block">
                Will the dice roll automatically on my turn?
              </span>
              No, you need to tap on the dice to roll it manually. But, in case
              of autoturn after 15 seconds, Dice will roll automatically.
            </p>
            <p>
              <span className="bold d-block">
                Do I get an extra turn for rolling a six?
              </span>
              No, you don't get an extra turn for rolling a six in this game.
              Extra turns are only awarded when you bring your token home or cut
              other static placed tokens on the board.
            </p>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
}
function HindiGameRules() {
  return (
    <div className="faq-section">
      <Accordion>
        <Accordion.Item eventKey="0">
          <Accordion.Header>खेल का सामान्य प्रारूप</Accordion.Header>
          <Accordion.Body>
            <p>
              <span className="bold">कुल चालें:</span> प्रत्येक खिलाड़ी के पास
              खेल पूरा करने के लिए 36 चालें होती हैं।
            </p>
            <p>
              <span className="bold">प्रति चाल समय सीमा:</span> खिलाड़ियों को
              प्रत्येक चाल के लिए 15 सेकंड मिलते हैं। यदि कोई खिलाड़ी 6 बार चाल
              मिस करता है, तो उसे खेल से बाहर कर दिया जाएगा, और उसका मौजूदा
              स्कोर फाइनल माना जाएगा।
            </p>
            <p>
              <span className="bold d-block">स्कोरिंग:</span>
            </p>
            <ul>
              <li>
                एक बॉक्स आगे बढ़ाने पर <span className="bold">1 पॉइंट </span>
                मिलता है।
              </li>
              <li>
                अंतिम स्थान पर पहुंचने पर आपको{' '}
                <span className="bold">10 अतिरिक्त</span> अंक मिलेंगे।
              </li>
              <li>
                खिलाड़ी टोकन पर टैप करके देख सकते हैं कि प्रत्येक टोकन कितने
                पॉइंट्स का है।
              </li>
            </ul>
            <p>
              <span className="bold">अतिरिक्त चालें:</span> खिलाड़ियों को निम्न
              स्थितियों में अतिरिक्त चालें मिलती हैं:
            </p>
            <ul>
              <li>वे बोर्ड पर एक फिक्स स्थान पर रखा गया टोकन काटते हैं।</li>
              <li>एक टोकन होम पोज़िशन पर पहुँचता है।</li>
            </ul>
            <p>
              <span className="bold">टोकन काटना:</span> प्रत्येक खेल में 36 ओपन
              चालें होती हैं, जिसमें <span className="bold">8-10 टोकन </span>{' '}
              काटने के लिए उपलब्ध होते हैं ताकि अतिरिक्त पॉइंट्स प्राप्त किए जा
              सकें।
            </p>
            <p>
              <span className="bold">बोर्ड सेटअप:</span> सभी खिलाड़ियों को एक
              समान बोर्ड लेआउट मिलता है, जिसमें टोकन समान शुरुआती पोज़िशन में
              रखे जाते हैं।
            </p>
            <p>
              <span className="bold">डाइस रोल:</span>
            </p>
            <ul>
              <li>
                प्रत्येक खिलाड़ी को प्रत्येक डाइस वैल्यू (1, 2, 3, 4, 5, और 6)
                की समान संख्या मिलती है।
              </li>
              <li>
                डाइस वैल्यूज़ रैंडम क्रम में होती हैं, ताकि सभी को अलग क्रम से
                रोल मिले।
              </li>
            </ul>
            <p>
              <span className="bold">उद्देश्य:</span> टोकन काटकर और उन्हें जल्दी
              से होम पहुंचाकर उच्चतम स्कोर बनाएं और लीडरबोर्ड में शीर्ष पर आएं।
            </p>
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="1">
          <Accordion.Header>
            खेल में टाई होने पर पुरस्कार वितरण [महत्वपूर्ण]
          </Accordion.Header>
          <Accordion.Body>
            <p>
              <span className="bold">बराबर रैंक: </span>
            </p>
            <p>
              यदि दो या अधिक खिलाड़ी समान स्कोर प्राप्त करते हैं, तो उन्हें एक
              ही रैंक माना जाएगा। उनकी रैंक के पुरस्कार पूल को जोड़कर सभी में
              समान रूप से बांटा जाएगा।
            </p>
            <p>
              <span className="bold d-block">1. पहले स्थान पर टाई:</span>
            </p>
            <p>
              यदि दो खिलाड़ी पहले स्थान पर टाई करते हैं, तो वे पहले और दूसरे
              स्थान के पुरस्कार को बराबर-बराबर बाँट लेंगे। अगले खिलाड़ी को तीसरे
              स्थान का पुरस्कार मिलेगा।
            </p>
            <p>उदाहरण:</p>
            <ul>
              <li>पहले स्थान का पुरस्कार: ₹1000</li>
              <li>दूसरे स्थान का पुरस्कार: ₹500</li>
              <li>
                यदि दो खिलाड़ी पहले स्थान पर टाई करते हैं, तो वे ₹1500 (₹1000 +
                ₹500) को बाँटते हैं, जिससे प्रत्येक को ₹750 मिलता है।
              </li>
              <li>अगले खिलाड़ी को तीसरे स्थान के लिए ₹300 मिलेगा।</li>
            </ul>
            <p>
              <span className="bold d-block">2. कई खिलाड़ियों की टाई:</span>
            </p>
            <p>
              यदि तीन या अधिक खिलाड़ी टाई करते हैं, तो वे अपने स्थानों के कुल
              पुरस्कार को समान रूप से बांट लेंगे।
            </p>
            <p>उदाहरण:</p>
            <ul>
              <li>तीन खिलाड़ी पहले स्थान पर टाई करते हैं</li>
              <li>
                वे पहले, दूसरे और तीसरे स्थान के कुल पुरस्कार को बराबर-बराबर
                बांटेंगे।
              </li>
            </ul>
            <hr />
            <p>
              <span className="d-block bold">
                अंतिम जीतने वाले स्थान पर टाई:
              </span>
            </p>
            <p>
              यदि अंतिम जीतने वाले स्थान पर टाई होती है, तो खिलाड़ी उस पुरस्कार
              को समान रूप से बांटते हैं और कोई अतिरिक्त स्थान नहीं जोड़ा जाता
              है।
            </p>
            <p>उदाहरण:</p>
            <ul>
              <li>
                यदि अंतिम पुरस्कार स्थान पर ₹200 के लिए दो खिलाड़ी टाई करते हैं,
                तो प्रत्येक को ₹100 मिलेगा।
              </li>
            </ul>
            <hr />
            <p>
              <span className="bold">लीडरबोर्ड:</span>
            </p>
            <p>
              टाई करने वाले खिलाड़ी लीडरबोर्ड में समान रैंक पर दिखाई देंगे, और
              अगला रैंक उसी के अनुसार एडजस्ट होगा (जैसे, यदि दो खिलाड़ी पहले
              स्थान पर टाई करते हैं, तो दूसरा स्थान नहीं होगा)।
            </p>
            <hr />
          </Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="2">
          <Accordion.Header>सामान्य प्रश्न</Accordion.Header>
          <Accordion.Body>
            <p>
              <span className="bold d-block">
                मुझे कौन से रंग के टोकन मिलेंगे?
              </span>
              आपको हमेशा रैंडम रंग के टोकन दिए जाएंगे। सभी खिलाड़ी रैंडम रंग के
              टोकन के साथ खेलते हैं।
            </p>
            <p>
              <span className="bold d-block">
                बोर्ड के अन्य टोकन स्थिर हैं, क्या यह सामान्य है?
              </span>
              हाँ, यह सामान्य है। केवल आपके रंग के टोकन ही चलेंगे; अन्य टोकन
              स्थिर रहेंगे।
            </p>
            <p>
              <span className="bold d-block">
                क्या अन्य स्थिर टोकन सभी खिलाड़ियों के लिए एक समान स्थान पर हैं?
              </span>
              हाँ, सभी खिलाड़ियों को एक समान बोर्ड प्रदान किया जाता है, जहाँ ये
              टोकन एक समान स्थिति में होते हैं।
            </p>
            <p>
              <span className="bold d-block">टाइमबैंक फीचर क्या है?</span>
              टाइमबैंक प्रत्येक गेम में 15 सेकंड के लिए प्रत्येक ऑटो टर्न प्रदान
              करता है। आपको कुल 6 ऑटो टर्न मिलते हैं, प्रत्येक में 15 सेकंड का
              समय होता है। यदि आप 6 बार चाल मिस करते हैं, तो आपको खेल से बाहर कर
              दिया जाएगा, और आपका मौजूदा स्कोर घोषित किया जाएगा।
            </p>
            <p>
              <span className="bold d-block">
                यदि मैं एक टोकन काटता हूँ तो क्या होता है?
              </span>
              जब आप एक अन्य टोकन काटते हैं, तो आपको उस टोकन की होम पोज़िशन से
              दूरी के बराबर पॉइंट्स मिलते हैं। उदाहरण के लिए, यदि टोकन अपनी होम
              पोज़िशन से 10 चालें आगे है, तो आपको 10 पॉइंट्स मिलेंगे। आप उस टोकन
              पर टैप करके स्कोर देख सकते हैं।
            </p>
            <p>
              <span className="bold d-block">
                मैं पॉइंट्स कैसे कमा सकता हूँ?{' '}
              </span>
              आप प्रत्येक बॉक्स को एक पॉइंट के लिए आगे बढ़ाते हैं। इसके
              अतिरिक्त, दूसरे टोकन को काटने पर आपको होम से उस टोकन की दूरी के
              आधार पर पॉइंट्स मिलते हैं। इसके अलावा, जब आपका टोकन अंतिम स्थान पर
              पहुंचता है तो आपको 10 अतिरिक्त अंक भी मिल सकते हैं।
            </p>
            <p>
              <span className="bold d-block">
                क्या मैं एक से अधिक स्कोर जमा कर सकता हूँ?
              </span>
              हाँ, आप किसी टूर्नामेंट में कई बार भाग लेकर अलग-अलग स्कोर जमा कर
              सकते हैं।
            </p>
            <p>
              <span className="bold d-block">
                टूर्नामेंट कब समाप्त होता है?
              </span>
              टूर्नामेंट समाप्त हो जाता है जब कार्यक्रम की शुरुआत में निर्दिष्ट
              समय सीमा समाप्त होती है या सभी एंट्रीज़ भर जाती हैं।
            </p>
            <p>
              <span className="bold d-block">
                क्या मैं अन्य प्रतिभागियों के स्कोर और रैंकिंग देख सकता हूँ?
              </span>
              हाँ, आप टूर्नामेंट में भाग लेने वाले सभी खिलाड़ियों के स्कोर और
              रैंकिंग को लीडरबोर्ड से देख सकते हैं।
            </p>
            <p>
              <span className="bold d-block">
                मुझे एक "अतिरिक्त चाल" कब मिलती है?
              </span>
              जब आप सफलतापूर्वक एक टोकन को होम पर लाते हैं, तो आपको एक अतिरिक्त
              चाल मिलती है। जितने अधिक टोकन आप होम पर ला सकते हैं, उतनी ही अधिक
              आपकी जीतने की संभावना बढ़ती है।
            </p>
            <p>
              <span className="bold d-block">
                क्या मैं अपनी चाल को छोड़ सकता हूँ?
              </span>
              नहीं, इस खेल में अपनी चाल को छोड़ने का विकल्प नहीं है।
            </p>
            <p>
              <span className="bold d-block">
                क्या मेरी बारी आने पर डाइस अपने-आप रोल हो जाएगी?
              </span>
              नहीं, आपको डाइस को मैन्युअली रोल करने के लिए टैप करना होगा। लेकिन,
              15 सेकंड के ऑटो टर्न के बाद, डाइस अपने आप रोल हो जाएगी।
            </p>
            <p>
              <span className="bold d-block">
                क्या मुझे छक्का रोल करने पर अतिरिक्त बारी मिलती है?
              </span>
              नहीं, इस खेल में छक्का रोल करने पर अतिरिक्त बारी नहीं मिलती है।
              अतिरिक्त बारी केवल तब मिलती है जब आप अपना टोकन होम पर लाते हैं या
              बोर्ड पर स्थिर रखे गए अन्य टोकनों को काटते हैं।
            </p>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
}

function FirstPrizeInfo({ dataTournament }: { dataTournament: Tournament }) {
  return (
    <div className="win-instant-content">
      <img src={iconSeal} alt="" />
      <div className="score">First Prize</div>
      <div className="title">
        {dataTournament?.prizes &&
          (dataTournament?.prizes[0]?.prizeTitle ??
            `₹${dataTournament?.prizes[0]?.prize}`)}
      </div>
      <div className="note">
        Note: Final prize will be announced at the end of the tournament
      </div>
    </div>
  );
}

export default LudoTournamentJoinPage;
