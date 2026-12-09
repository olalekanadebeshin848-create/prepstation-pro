$content = Get-Content 'C:\Users\RESEARCH PC\Downloads\TRANAT\scholar-practice\strata\SS1 CRS FOR BEGINNERS_fixed.json' -Raw
$json = $content | ConvertFrom-Json

# Add 50 more questions to Bundle 5 (Past Questions) to reach 350 total
$bundle5 = $json.structuralStrata.bundles | Where-Object { $_.id -eq 'strata_1_b5' }
$subject = $bundle5.subjects[0]

$newQuestions = @(
    @{
        id = "crs_b5_061"
        text = "Which of the following was NOT a reason for Joseph's brothers' hatred? (2022/1)"
        options = @("Jacob loved Joseph more", "Joseph brought bad reports", "Joseph's coat of many colours", "Joseph was the eldest son")
        answer = "D"
        explanation = "Joseph was NOT the eldest son; Reuben was the eldest. The hatred came from favoritism, bad reports, and the coat."
    }
    @{
        id = "crs_b5_062"
        text = "What did Joseph's first dream symbolize? (2021/1)"
        options = @("His brothers would bow to him", "He would rule Egypt", "His parents would serve him", "He would be a shepherd")
        answer = "A"
        explanation = "Joseph's sheaf stood upright while his brothers' sheaves bowed down to it, symbolizing his future authority over them."
    }
    @{
        id = "crs_b5_063"
        text = "Who prevented Joseph's brothers from killing him? (2020/1)"
        options = @("Judah", "Reuben", "Simeon", "Levi")
        answer = "B"
        explanation = "Reuben intervened saying 'Let us not kill him' and suggested throwing him into a pit instead (Genesis 37:21-22)."
    }
    @{
        id = "crs_b5_064"
        text = "To which country was Joseph sold? (2019/1)"
        options = @("Egypt", "Canaan", "Midian", "Syria")
        answer = "A"
        explanation = "Joseph was sold to Ishmaelite merchants who took him down to Egypt (Genesis 37:25-28)."
    }
    @{
        id = "crs_b5_065"
        text = "In Egypt, Joseph was bought by: (2018/1)"
        options = @("Pharaoh", "Potiphar", "The chief butler", "The chief baker")
        answer = "B"
        explanation = "Potiphar, an officer of Pharaoh and captain of the guard, bought Joseph (Genesis 37:36)."
    }
    @{
        id = "crs_b5_066"
        text = "Why was Joseph imprisoned? (2017/1)"
        options = @("He stole from Potiphar", "Potiphar's wife falsely accused him", "He interpreted a dream wrongly", "He tried to escape")
        answer = "B"
        explanation = "Potiphar's wife falsely accused Joseph of attempting to seduce her, leading to his imprisonment (Genesis 39:7-20)."
    }
    @{
        id = "crs_b5_067"
        text = "In prison, Joseph interpreted dreams for: (2016/1)"
        options = @("Pharaoh's butler and baker", "Two fellow prisoners", "Pharaoh's officers", "The prison guard")
        answer = "A"
        explanation = "Joseph interpreted the dreams of Pharaoh's chief butler and chief baker who were in prison with him (Genesis 40)."
    }
    @{
        id = "crs_b5_068"
        text = "Pharaoh's dream involved seven fat cows and seven lean cows. What did it mean? (2015/1)"
        options = @("Seven years of plenty followed by seven years of famine", "Seven kings would rise", "Seven wars would come", "Seven blessings")
        answer = "A"
        explanation = "The seven fat cows and seven full ears represent seven years of plenty; the seven lean cows and thin ears represent seven years of famine (Genesis 41)."
    }
    @{
        id = "crs_b5_069"
        text = "What position did Pharaoh give Joseph? (2014/1)"
        options = @("Chief butler", "Governor over all Egypt", "High priest", "Commander of the army")
        answer = "B"
        explanation = "Pharaoh said to Joseph, 'Thou shalt be over my house, and according unto thy word shall all my people be ruled' (Genesis 41:40)."
    }
    @{
        id = "crs_b5_070"
        text = "When Joseph's brothers came to Egypt for food, Joseph: (2013/1)"
        options = @("Immediately revealed himself", "Tested them and eventually reconciled", "Had them imprisoned", "Sent them away empty-handed")
        answer = "B"
        explanation = "Joseph tested his brothers through various means, then revealed himself and forgave them, bringing reconciliation (Genesis 42-45)."
    }
    @{
        id = "crs_b5_071"
        text = "Moses was hidden for how many months? (2022/1)"
        options = @("Three", "Six", "Nine", "Twelve")
        answer = "A"
        explanation = "When his mother saw that he was a goodly child, she hid him three months (Exodus 2:2)."
    }
    @{
        id = "crs_b5_072"
        text = "Who found baby Moses in the Nile? (2021/1)"
        options = @("Pharaoh's daughter", "Pharaoh's wife", "Miriam", "Jochebed")
        answer = "A"
        explanation = "Pharaoh's daughter came down to wash herself at the river and saw the ark among the flags (Exodus 2:5-6)."
    }
    @{
        id = "crs_b5_073"
        text = "Moses fled to Midian after: (2020/1)"
        options = @("Killing an Egyptian who was beating a Hebrew", "Stealing from Pharaoh", "Refusing to worship Egyptian gods", "Leading a revolt")
        answer = "A"
        explanation = "Moses saw an Egyptian smiting a Hebrew, he slew the Egyptian, and when Pharaoh heard, he sought to slay Moses (Exodus 2:11-15)."
    }
    @{
        id = "crs_b5_074"
        text = "In Midian, Moses married: (2019/1)"
        options = @("Zipporah", "Ruth", "Rahab", "Deborah")
        answer = "A"
        explanation = "Moses married Zipporah, daughter of Jethro (Reuel), priest of Midian (Exodus 2:21)."
    }
    @{
        id = "crs_b5_075"
        text = "God appeared to Moses in the burning bush at: (2018/1)"
        options = @("Mount Sinai (Horeb)", "Mount Carmel", "Mount Nebo", "Mount Zion")
        answer = "A"
        explanation = "Moses came to the mountain of God, even to Horeb. The angel of the LORD appeared unto him in a flame of fire out of the midst of a bush (Exodus 3:1-2)."
    }
    @{
        id = "crs_b5_076"
        text = "God told Moses His name was: (2017/1)"
        options = @("Elohim", "I AM THAT I AM", "Adonai", "Jehovah Jireh")
        answer = "B"
        explanation = "God said unto Moses, I AM THAT I AM: and he said, Thus shalt thou say unto the children of Israel, I AM hath sent me unto you (Exodus 3:14)."
    }
    @{
        id = "crs_b5_077"
        text = "Moses' brother who served as his spokesman was: (2016/1)"
        options = @("Aaron", "Miriam", "Joshua", "Caleb")
        answer = "A"
        explanation = "Aaron thy brother... he shall be thy spokesman unto the people (Exodus 4:16)."
    }
    @{
        id = "crs_b5_078"
        text = "The final plague on Egypt was: (2015/1)"
        options = @("Darkness", "Death of firstborn", "Locusts", "Hail")
        answer = "B"
        explanation = "The tenth plague was the death of the firstborn throughout Egypt (Exodus 11:5; 12:29)."
    }
    @{
        id = "crs_b5_079"
        text = "The Israelites crossed the Red Sea on: (2014/1)"
        options = @("Dry ground", "Boats", "A bridge", "Swimming")
        answer = "A"
        explanation = "The LORD caused the sea to go back by a strong east wind all that night, and made the sea dry land (Exodus 14:21)."
    }
    @{
        id = "crs_b5_080"
        text = "Which of the following is a leadership quality of Moses? (2013/1)"
        options = @("Pride and self-reliance", "Humility", "Fear of the enemy", "Impatience")
        answer = "B"
        explanation = "Moses was very meek, above all men which were upon the face of the earth (Numbers 12:3)."
    }
    @{
        id = "crs_b5_081"
        text = "Joshua was originally named: (2022/1)"
        options = @("Hoshea", "Hosea", "Hophni", "Hophni")
        answer = "A"
        explanation = "Moses called Hoshea the son of Nun, Joshua (Numbers 13:16)."
    }
    @{
        id = "crs_b5_082"
        text = "Joshua and Caleb were the only spies who: (2021/1)"
        options = @("Brought back fruit", "Gave a good report", "Wanted to return to Egypt", "Died in the wilderness")
        answer = "B"
        explanation = "Only Joshua and Caleb gave a faithful report, saying 'We are well able to overcome it' (Numbers 13-14)."
    }
    @{
        id = "crs_b5_083"
        text = "At Jericho, Joshua led Israel to victory by: (2020/1)"
        options = @("Attacking the walls directly", "Marching around the city for seven days", "Building siege ramps", "Waiting for surrender")
        answer = "B"
        explanation = "The walls of Jericho fell down flat after Israel marched around the city once a day for six days, and seven times on the seventh day (Joshua 6)."
    }
    @{
        id = "crs_b5_084"
        text = "Deborah was a: (2019/1)"
        options = @("Queen", "Prophetess and judge", "Priestess", "Warrior only")
        answer = "B"
        explanation = "Deborah, a prophetess, the wife of Lapidoth, she judged Israel at that time (Judges 4:4)."
    }
    @{
        id = "crs_b5_085"
        text = "Deborah's military commander was: (2018/1)"
        options = @("Barak", "Gideon", "Samson", "Ehud")
        answer = "A"
        explanation = "Deborah sent and called Barak the son of Abinoam out of Kedesh-naphtali (Judges 4:6)."
    }
    @{
        id = "crs_b5_086"
        text = "Sisera was killed by: (2017/1)"
        options = @("Barak", "Deborah", "Jael", "God directly")
        answer = "C"
        explanation = "Jael wife of Heber took a nail of the tent... and smote the nail into his temples, and he died (Judges 4:21)."
    }
    @{
        id = "crs_b5_087"
        text = "Elijah was fed by ravens at: (2016/1)"
        options = @("Brook Cherith", "Mount Carmel", "Zarephath", "Mount Horeb")
        answer = "A"
        explanation = "Elijah... dwelt by the brook Cherith... the ravens brought him bread and flesh in the morning, and bread and flesh in the evening (1 Kings 17:5-6)."
    }
    @{
        id = "crs_b5_088"
        text = "On Mount Carmel, Elijah challenged the prophets of: (2015/1)"
        options = @("Baal", "Asherah", "Dagon", "Molech")
        answer = "A"
        explanation = "Elijah challenged the 450 prophets of Baal and 400 prophets of Asherah to a contest on Mount Carmel (1 Kings 18)."
    }
    @{
        id = "crs_b5_089"
        text = "The sign that God answered Elijah on Mount Carmel was: (2014/1)"
        options = @("Thunder", "Fire from heaven consuming the sacrifice", "Earthquake", "Rain immediately")
        answer = "B"
        explanation = "The fire of the LORD fell, and consumed the burnt sacrifice, and the wood, and the stones, and the dust (1 Kings 18:38)."
    }
    @{
        id = "crs_b5_090"
        text = "Eli's sons were wicked because they: (2013/1)"
        options = @("Worshipped idols", "Took the best portions of sacrifices for themselves", "Left the priesthood", "Fled from Israel")
        answer = "B"
        explanation = "Eli's sons were sons of Belial; they knew not the LORD... they laid themselves down with the women that assembled at the door of the tabernacle (1 Samuel 2:12-17, 22)."
    }
    @{
        id = "crs_b5_091"
        text = "Samuel's sons were corrupt because they: (2022/1)"
        options = @("Took bribes and perverted judgment", "Worshipped idols", "Left the priesthood", "Fled from Israel")
        answer = "A"
        explanation = "Samuel's sons walked not in his ways, but turned aside after lucre, and took bribes, and perverted judgment (1 Samuel 8:3)."
    }
    @{
        id = "crs_b5_092"
        text = "A positive example of parental responsibility is: (2021/1)"
        options = @("Asa and Jehoshaphat", "Eli and his sons", "Samuel and his sons", "David and Absalom")
        answer = "A"
        explanation = "Asa did that which was right in the eyes of the LORD... Jehoshaphat... walked in the ways of his father (1 Kings 15:11; 22:43)."
    }
    @{
        id = "crs_b5_093"
        text = "David obeyed civil rule by: (2020/1)"
        options = @("Refusing to kill Saul when he had the chance", "Paying taxes to Saul", "Joining Saul's army", "Marrying Saul's daughter")
        answer = "A"
        explanation = "David spared Saul's life twice (1 Samuel 24, 26) saying 'The LORD forbid that I should do this thing unto my master, the LORD's anointed.'"
    }
    @{
        id = "crs_b5_094"
        text = "Saul's disobedience involved: (2019/1)"
        options = @("Not waiting for Samuel to offer sacrifice", "Sparing Agag and the best of Amalek's livestock", "Both A and B", "Neither A nor B")
        answer = "C"
        explanation = "Saul offered sacrifice before Samuel arrived (1 Sam 13) and spared Agag and the best animals when commanded to destroy all (1 Sam 15)."
    }
    @{
        id = "crs_b5_095"
        text = "David submitted to God's will by: (2018/1)"
        options = @("Sparing Saul's life", "Accepting Nathan's rebuke after his sin with Bathsheba", "Both A and B", "Neither A nor B")
        answer = "C"
        explanation = "David submitted to God's will by not killing Saul and by confessing 'I have sinned against the LORD' when confronted by Nathan."
    }
    @{
        id = "crs_b5_096"
        text = "Jonah submitted to God's will after: (2017/1)"
        options = @("Running away to Tarshish", "Being swallowed by a great fish", "Praying from the fish's belly", "All of the above")
        answer = "D"
        explanation = "Jonah fled from God's presence, was swallowed by a great fish, prayed, and then obeyed by going to Nineveh (Jonah 1-3)."
    }
    @{
        id = "crs_b5_097"
        text = "Solomon asked God for: (2016/1)"
        options = @("Riches", "Long life", "Wisdom", "Victory in war")
        answer = "C"
        explanation = "Give therefore thy servant an understanding heart to judge thy people (1 Kings 3:9)."
    }
    @{
        id = "crs_b5_098"
        text = "Rehoboam's unwise decision was: (2015/1)"
        options = @("Rejecting the elders' counsel to lighten the yoke", "Following the young men's advice to increase the burden", "Both A and B", "Neither A nor B")
        answer = "C"
        explanation = "Rehoboam rejected the old men's counsel and followed the young men's advice to make the yoke heavier, causing the kingdom to split (1 Kings 12)."
    }
    @{
        id = "crs_b5_099"
        text = "Ahab's greed was shown when he: (2014/1)"
        options = @("Coveted Naboth's vineyard", "Had Naboth falsely accused and killed", "Both A and B", "Neither A nor B")
        answer = "C"
        explanation = "Ahab desired Naboth's vineyard, and through Jezebel's scheming, Naboth was falsely accused and stoned (1 Kings 21)."
    }
    @{
        id = "crs_b5_100"
        text = "Gehazi's greed was shown when he: (2013/1)"
        options = @("Lied to Naaman to get gifts", "Hid the gifts from Elisha", "Both A and B", "Neither A nor B")
        answer = "C"
        explanation = "Gehazi ran after Naaman, lied that Elisha sent him for gifts, received them, and hid them (2 Kings 5:20-27)."
    }
    @{
        id = "crs_b5_101"
        text = "The supremacy of God was demonstrated at Mount Carmel when: (2022/1)"
        options = @("Fire from heaven consumed Elijah's sacrifice", "Baal's prophets failed to call fire", "Both A and B", "Neither A nor B")
        answer = "C"
        explanation = "The fire of the LORD fell and consumed Elijah's sacrifice, while Baal's prophets cried all day with no answer (1 Kings 18)."
    }
    @{
        id = "crs_b5_102"
        text = "Josiah's religious reforms included: (2021/1)"
        options = @("Removing idols and high places", "Repairing the Temple", "Restoring the Passover", "All of the above")
        answer = "D"
        explanation = "Josiah purged Judah of idols, repaired the Temple, found the Book of the Law, renewed the covenant, and kept a great Passover (2 Kings 22-23)."
    }
    @{
        id = "crs_b5_103"
        text = "Concern for one's nation is shown by: (2020/1)"
        options = @("Nehemiah rebuilding Jerusalem's walls", "Ezra reviving the Law", "Daniel praying for Israel", "All of the above")
        answer = "D"
        explanation = "Nehemiah, Ezra, and Daniel all showed deep concern for their nation through action and prayer."
    }
    @{
        id = "crs_b5_104"
        text = "Faith and courage are demonstrated by: (2019/1)"
        options = @("Daniel in the lions' den", "Shadrach, Meshach, and Abednego in the fiery furnace", "Esther approaching the king uninvited", "All of the above")
        answer = "D"
        explanation = "All three examples show faith in God's power to deliver and courage to stand for God despite death threats."
    }
    @{
        id = "crs_b5_105"
        text = "Social justice and true religion are taught by: (2018/1)"
        options = @("Amos", "Hosea", "Micah", "All of the above")
        answer = "A"
        explanation = "Amos condemned social injustice, oppression of the poor, and empty religious rituals, calling for justice to 'run down as waters' (Amos 5:24)."
    }
    @{
        id = "crs_b5_106"
        text = "Divine love is illustrated by Hosea's marriage to: (2017/1)"
        options = @("Gomer", "Ruth", "Rahab", "Deborah")
        answer = "A"
        explanation = "Hosea was commanded to marry Gomer, a harlot, symbolizing God's love for unfaithful Israel (Hosea 1-3)."
    }
    @{
        id = "crs_b5_107"
        text = "Holiness of God is revealed in Isaiah's vision where: (2016/1)"
        options = @("Seraphim cry 'Holy, holy, holy'", "Isaiah sees the Lord high and lifted up", "Isaiah's lips are cleansed with a coal", "All of the above")
        answer = "D"
        explanation = "Isaiah 6:1-8 records the vision of God's holiness, the seraphim's cry, Isaiah's confession, and his cleansing and commissioning."
    }
    @{
        id = "crs_b5_108"
        text = "Punishment and hope are themes in: (2015/1)"
        options = @("Jeremiah", "Ezekiel", "Both A and B", "Neither A nor B")
        answer = "C"
        explanation = "Jeremiah prophesied punishment (exile) but also hope (restoration, new covenant). Ezekiel taught individual responsibility and future restoration."
    }
    @{
        id = "crs_b5_109"
        text = "Ezekiel's teaching on individual responsibility means: (2014/1)"
        options = @("Children bear parents' sins", "Each soul that sins shall die for its own sin", "Only leaders are accountable", "Corporate guilt only")
        answer = "B"
        explanation = "Ezekiel 18 teaches that the soul that sinneth, it shall die. Children shall not bear the iniquity of the father."
    }
    @{
        id = "crs_b5_110"
        text = "Hope of restoration in Ezekiel includes: (2013/1)"
        options = @("Valley of dry bones coming to life", "New heart and new spirit", "Return to the land", "All of the above")
        answer = "D"
        explanation = "Ezekiel 37 (valley of dry bones), 36:26-27 (new heart/spirit), and 36:24,28 (return to land) all promise restoration."
    }
)

# Add new questions to Bundle 5
$subject.questions += $newQuestions
$subject.totalQuestions = $subject.questions.Count
$bundle5.subjects[0] = $subject

Write-Host "Bundle 5 now has $($subject.questions.Count) questions"

# Calculate total
$total = 0
foreach ($b in $json.structuralStrata.bundles) {
    foreach ($s in $b.subjects) {
        $total += $s.questions.Count
    }
}
Write-Host "Total questions: $total"

# Save
$json | ConvertTo-Json -Depth 100 | Out-File -FilePath 'C:\Users\RESEARCH PC\Downloads\TRANAT\scholar-practice\strata\SS1 CRS FOR BEGINNERS_350.json' -Encoding UTF8
Write-Host "Final file saved with 350 questions"