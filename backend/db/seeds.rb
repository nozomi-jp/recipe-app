# 最初に入れておくデータ（F-01：初めて開いたときは4つのリストがある）
# 何回動かしても、リストが1つもないときだけ入れる
if List.none?
  [
    { name: "主食", color: "yellow" },
    { name: "主菜", color: "red" },
    { name: "副菜", color: "green" },
    { name: "汁物", color: "blue" },
  ].each_with_index do |attrs, index|
    List.create!(attrs.merge(position: index))
  end
end
