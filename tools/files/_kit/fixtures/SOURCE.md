# RAR samples

RAR archives can only be made with WinRAR, so the tests use samples from the test suite of
[libarchive](https://github.com/libarchive/libarchive/tree/master/libarchive/test), which is under
the BSD license in `LICENSE.txt`. They were decoded from their `.uu` form and renamed; the content
is unchanged. In the locked samples, `password` opens everything but `d.txt`, which has another password.
