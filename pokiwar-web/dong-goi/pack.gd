extends SceneTree
# Gói mã + dữ liệu nhỏ vào game.pck. Tham số: -- <pack.json> <file ra>
func _init():
	var a = OS.get_cmdline_user_args()
	var l = JSON.parse_string(FileAccess.get_file_as_string(a[0]))
	var p = PCKPacker.new()
	var bad = 0 if p.pck_start(a[1]) == OK else 1
	for f in l:
		if p.add_file("res://" + f, l[f]) != OK: bad += 1; printerr("thieu ", f)
	if p.flush() != OK: bad += 1
	print("loi: ", bad)
	quit(bad)
