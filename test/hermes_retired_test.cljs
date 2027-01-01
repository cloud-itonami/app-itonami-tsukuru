(ns hermes-retired-test
  "AWAI-3315: the retired Hermes profiles stay retired and off the murakumo rail."
  (:require ["node:fs" :as fs] ["node:test" :refer [test]] ["node:assert/strict" :as a]))

(def records "ontology/agent-profile-records.json")

(def profiles ["tsukuru-design-review" "tsukuru-rfq" "tsukuru-sim"])

(defn read-text [path] (fs/readFileSync path "utf8"))

(test "the retired profiles are gone and live on as records only"
  (fn []
    (a/equal (fs/existsSync "hermes") false)
    (let [text (read-text records)]
      (doseq [p profiles] (a/ok (.includes text p) p)))))

(test "the records keep no murakumo/mishima rail pin"
  (fn []
    (let [text (read-text records)]
      (doseq [banned ["murakumo" "mishima"]]
        (a/equal (.includes text banned) false (str records " names " banned))))))
